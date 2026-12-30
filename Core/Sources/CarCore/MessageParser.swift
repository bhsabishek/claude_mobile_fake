import Foundation

public struct ParsedMessage: Equatable {
    public let type: EventType
    public let amount: Double
    public let balance: Double?
}

/// Turns a bank / FASTag SMS or email into a transaction.
public enum MessageParser {
    private static let money = #"(?:\brs\.?|\binr|₹)\s*([0-9][0-9,]*(?:\.[0-9]{1,2})?)"#
    private static let ignore = #"\b(otp|offer|cashback|win|reward points|statement|due date|declined|failed|unsuccessful)\b"#
    private static let debit = #"\b(debited|deducted|spent|paid|sent|withdrawn|toll|purchase)\b"#
    private static let credit = #"recharge|credited|top[- ]?up|added"#
    private static let fuel = #"\b(petrol|fuel|filling station|service station|indian ?oil|iocl|bharat petroleum|bpcl|hindustan petroleum|hpcl|nayara|shell)\b"#

    public static func parse(_ text: String) -> ParsedMessage? {
        var t = text.replacingOccurrences(of: #"\s+"#, with: " ", options: .regularExpression)

        // Take the balance out first so it is never read as the amount.
        var balance: Double?
        if let m = match(#"\b(?:bal|balance)\b[^0-9₹]{0,20}?"# + money, t) {
            balance = number(m.group)
            t.removeSubrange(m.whole)
        }

        guard match(ignore, t) == nil,
              let found = match(money, t), let amount = number(found.group), amount > 0 else { return nil }

        var type: EventType?
        if match(#"fas ?tag|toll plaza"#, t) != nil {
            if match(credit, t) != nil { type = .recharge }
            else if match(debit, t) != nil { type = .toll }
        } else if match(fuel, t) != nil && match(debit, t) != nil {
            type = .fuel
        }
        guard let type else { return nil }
        return ParsedMessage(type: type, amount: amount, balance: balance)
    }

    private static func number(_ s: String) -> Double? {
        Double(s.replacingOccurrences(of: ",", with: ""))
    }

    private static func match(_ pattern: String, _ text: String) -> (whole: Range<String.Index>, group: String)? {
        guard let regex = try? NSRegularExpression(pattern: pattern, options: .caseInsensitive),
              let r = regex.firstMatch(in: text, range: NSRange(text.startIndex..., in: text)),
              let whole = Range(r.range, in: text) else { return nil }
        let group = r.numberOfRanges > 1 ? Range(r.range(at: 1), in: text).map { String(text[$0]) } : nil
        return (whole, group ?? "")
    }
}
