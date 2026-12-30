import AuthenticationServices
import CryptoKit
import Foundation
import Security
import UIKit

/// Read-only Gmail access using Google's OAuth flow for iOS apps (no SDK, no server).
@MainActor
final class Gmail: NSObject, ObservableObject, ASWebAuthenticationPresentationContextProviding {
    static let shared = Gmail()

    @Published private(set) var connected = Keychain.read() != nil
    @Published var status = ""
    var clientID: String {
        get { UserDefaults.standard.string(forKey: "clientID") ?? "" }
        set { UserDefaults.standard.set(newValue.trimmingCharacters(in: .whitespaces), forKey: "clientID") }
    }

    private var scheme: String { clientID.split(separator: ".").reversed().joined(separator: ".") }
    private var redirect: String { scheme + ":/oauth" }

    func presentationAnchor(for session: ASWebAuthenticationSession) -> ASPresentationAnchor {
        UIApplication.shared.connectedScenes.compactMap { ($0 as? UIWindowScene)?.keyWindow }.first
            ?? ASPresentationAnchor()
    }

    func connect() async {
        do {
            let verifier = UUID().uuidString + UUID().uuidString
            let challenge = Data(SHA256.hash(data: Data(verifier.utf8))).base64URL
            var url = URLComponents(string: "https://accounts.google.com/o/oauth2/v2/auth")!
            url.queryItems = [
                .init(name: "client_id", value: clientID),
                .init(name: "redirect_uri", value: redirect),
                .init(name: "response_type", value: "code"),
                .init(name: "scope", value: "https://www.googleapis.com/auth/gmail.readonly"),
                .init(name: "code_challenge", value: challenge),
                .init(name: "code_challenge_method", value: "S256"),
            ]
            let callback: URL = try await withCheckedThrowingContinuation { done in
                let session = ASWebAuthenticationSession(url: url.url!, callbackURLScheme: scheme) { result, error in
                    if let result { done.resume(returning: result) }
                    else { done.resume(throwing: error ?? URLError(.cancelled)) }
                }
                session.presentationContextProvider = self
                if !session.start() { done.resume(throwing: URLError(.cannotConnectToHost)) }
            }
            guard let code = URLComponents(url: callback, resolvingAgainstBaseURL: false)?
                .queryItems?.first(where: { $0.name == "code" })?.value else { throw URLError(.userAuthenticationRequired) }
            let token = try await token([
                "grant_type": "authorization_code", "code": code,
                "code_verifier": verifier, "redirect_uri": redirect,
            ])
            guard let refresh = token.refresh_token else { throw URLError(.userAuthenticationRequired) }
            Keychain.write(refresh)
            connected = true
            await sync()
        } catch {
            status = "Could not connect: \(error.localizedDescription)"
        }
    }

    func disconnect() {
        Keychain.write(nil)
        connected = false
        status = ""
    }

    private struct Token: Decodable { let access_token: String; let refresh_token: String? }
    private struct List: Decodable { struct Item: Decodable { let id: String }; let messages: [Item]? }
    private struct Message: Decodable { let internalDate: String; let payload: Part; let snippet: String }
    private struct Part: Decodable {
        struct Body: Decodable { let data: String? }
        struct Header: Decodable { let name, value: String }
        let mimeType: String?
        let headers: [Header]?
        let body: Body?
        let parts: [Part]?

        var plainText: String? {
            if mimeType == "text/plain", let d = body?.data, let raw = Data(base64URL: d) {
                return String(data: raw, encoding: .utf8)
            }
            return parts?.lazy.compactMap(\.plainText).first
        }
    }

    private func token(_ fields: [String: String]) async throws -> Token {
        var request = URLRequest(url: URL(string: "https://oauth2.googleapis.com/token")!)
        request.httpMethod = "POST"
        request.setValue("application/x-www-form-urlencoded", forHTTPHeaderField: "Content-Type")
        var safe = CharacterSet.alphanumerics
        safe.insert(charactersIn: "-._~")
        request.httpBody = Data(fields.merging(["client_id": clientID]) { a, _ in a }
            .map { "\($0.key)=\($0.value.addingPercentEncoding(withAllowedCharacters: safe) ?? "")" }
            .joined(separator: "&").utf8)
        return try await send(request)
    }

    private func send<T: Decodable>(_ request: URLRequest) async throws -> T {
        let (data, response) = try await URLSession.shared.data(for: request)
        guard (response as? HTTPURLResponse)?.statusCode == 200 else { throw URLError(.badServerResponse) }
        return try JSONDecoder().decode(T.self, from: data)
    }

    private func get<T: Decodable>(_ path: String, _ query: [URLQueryItem], _ access: String) async throws -> T {
        var url = URLComponents(string: "https://gmail.googleapis.com/gmail/v1/users/me/" + path)!
        url.queryItems = query
        var request = URLRequest(url: url.url!)
        request.setValue("Bearer " + access, forHTTPHeaderField: "Authorization")
        return try await send(request)
    }

    func sync() async {
        guard let refresh = Keychain.read() else { return }
        do {
            let access = try await token(["grant_type": "refresh_token", "refresh_token": refresh]).access_token
            let list: List = try await get("messages", [
                .init(name: "q", value: "(fastag OR petrol OR fuel OR \"filling station\") newer_than:7d"),
                .init(name: "maxResults", value: "50"),
            ], access)
            var seen = Set(UserDefaults.standard.stringArray(forKey: "seenMail") ?? [])
            for item in list.messages ?? [] where !seen.contains(item.id) {
                let m: Message = try await get("messages/\(item.id)", [.init(name: "format", value: "full")], access)
                let subject = m.payload.headers?.first { $0.name.lowercased() == "subject" }?.value ?? ""
                let body = m.payload.plainText ?? m.snippet
                let time = Date(timeIntervalSince1970: (Double(m.internalDate) ?? 0) / 1000)
                Store.shared.add(message: subject + ". " + String(body.prefix(1500)),
                                 source: .gmail, time: time, id: item.id)
                seen.insert(item.id)
            }
            UserDefaults.standard.set(Array(seen), forKey: "seenMail")
            status = "Checked \(Date.now.formatted(date: .omitted, time: .shortened))"
        } catch {
            status = "Gmail check failed. If it keeps failing, disconnect and connect again."
        }
    }
}

private enum Keychain {
    private static var query: [String: Any] {
        [kSecClass as String: kSecClassGenericPassword, kSecAttrService as String: "gmail-refresh"]
    }

    static func read() -> String? {
        var q = query
        q[kSecReturnData as String] = true
        var out: AnyObject?
        guard SecItemCopyMatching(q as CFDictionary, &out) == errSecSuccess, let data = out as? Data else { return nil }
        return String(data: data, encoding: .utf8)
    }

    static func write(_ value: String?) {
        SecItemDelete(query as CFDictionary)
        guard let value else { return }
        var q = query
        q[kSecValueData as String] = Data(value.utf8)
        q[kSecAttrAccessible as String] = kSecAttrAccessibleAfterFirstUnlock
        SecItemAdd(q as CFDictionary, nil)
    }
}

private extension Data {
    var base64URL: String {
        base64EncodedString().replacingOccurrences(of: "+", with: "-")
            .replacingOccurrences(of: "/", with: "_").replacingOccurrences(of: "=", with: "")
    }

    init?(base64URL: String) {
        var s = base64URL.replacingOccurrences(of: "-", with: "+").replacingOccurrences(of: "_", with: "/")
        while s.count % 4 != 0 { s += "=" }
        self.init(base64Encoded: s)
    }
}
