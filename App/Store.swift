import CarCore
import Foundation

/// All data stays on the phone, in one JSON file.
@MainActor
final class Store: ObservableObject {
    static let shared = Store()

    private struct Saved: Codable {
        var events: [Event] = []
        var trips: [Trip] = []
        var petrolPrice = 103.0
        var defaultMileage = 15.0
    }

    @Published private var data = Saved() { didSet { save() } }
    private let url = URL.documentsDirectory.appending(path: "data.json")
    private var readable = true

    private init() {
        guard FileManager.default.fileExists(atPath: url.path) else { return }
        do {
            data = try JSONDecoder().decode(Saved.self, from: Data(contentsOf: url))
        } catch {
            readable = false   // never overwrite a file we could not read
        }
    }

    private func save() {
        guard readable, let json = try? JSONEncoder().encode(data) else { return }
        try? json.write(to: url, options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])
    }

    var events: [Event] { data.events.sorted { $0.time > $1.time } }
    var trips: [Trip] { data.trips.sorted { $0.start > $1.start } }
    var stats: Stats { Stats(events: data.events, trips: data.trips, defaultMileage: data.defaultMileage) }
    var petrolPrice: Double {
        get { data.petrolPrice }
        set { data.petrolPrice = newValue }
    }
    var defaultMileage: Double {
        get { data.defaultMileage }
        set { data.defaultMileage = newValue }
    }

    @discardableResult
    func add(message: String, source: Source, time: Date = .now, id: String = UUID().uuidString) -> String {
        guard let p = MessageParser.parse(message) else { return "Ignored: not a car transaction" }
        return add(Event(id: id, time: time, type: p.type, amount: p.amount,
                         balance: p.balance, source: source))
    }

    @discardableResult
    func add(_ event: Event) -> String {
        var event = event
        if Stats.isDuplicate(event, in: data.events) { return "Already recorded" }
        if event.type == .fuel && event.litres == nil && data.petrolPrice > 0 {
            event.litres = event.amount / data.petrolPrice
        }
        data.events.append(event)
        return "Saved \(event.type.rawValue) ₹\(Int(event.amount))"
    }

    func add(_ trip: Trip) { data.trips.append(trip) }
    func delete(event: Event) { data.events.removeAll { $0.id == event.id } }
    func delete(trip: Trip) { data.trips.removeAll { $0.id == trip.id } }
    func toggleFullTank(_ event: Event) {
        if let i = data.events.firstIndex(where: { $0.id == event.id }) { data.events[i].fullTank.toggle() }
    }
}
