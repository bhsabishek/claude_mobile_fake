import Foundation

public struct Stats {
    public let mileage: Double
    public let mileageBasis: String
    public let fastagBalance: Double?
    public let tollTotal: Double
    public let fuelSpend: Double
    public let lastFill: Event?
    public let totalKm: Double

    public init(events: [Event], trips: [Trip], defaultMileage: Double) {
        let sorted = events.sorted { $0.time < $1.time }
        let fills = sorted.filter { $0.type == .fuel && ($0.litres ?? 0) > 0 }

        // Mileage = km between two fills / litres added after the first of them.
        // Full-tank fills give the best figure; otherwise all fills give an estimate.
        var mileage = defaultMileage
        var basis = "your default"
        let full = fills.filter(\.fullTank)
        let pick = full.count >= 2 ? full : (fills.count >= 3 ? fills : [])
        if let first = pick.first?.time, let last = pick.last?.time {
            let litres = fills.filter { $0.time > first && $0.time <= last }.reduce(0) { $0 + ($1.litres ?? 0) }
            let km = trips.filter { $0.end > first && $0.end <= last }.reduce(0) { $0 + $1.km }
            // Ignore nonsense caused by trips or fills that were never recorded.
            if litres > 0 && (3...100).contains(km / litres) {
                mileage = km / litres
                basis = full.count >= 2 ? "full-tank fills" : "estimate from all fills"
            }
        }
        self.mileage = mileage
        self.mileageBasis = basis
        fastagBalance = sorted.last { ($0.type == .toll || $0.type == .recharge) && $0.balance != nil }?.balance
        tollTotal = sorted.filter { $0.type == .toll }.reduce(0) { $0 + $1.amount }
        fuelSpend = sorted.filter { $0.type == .fuel }.reduce(0) { $0 + $1.amount }
        lastFill = fills.last
        totalKm = trips.reduce(0) { $0 + $1.km }
    }

    /// The same payment often arrives by SMS and by email.
    public static func isDuplicate(_ new: Event, in events: [Event]) -> Bool {
        events.contains {
            $0.id == new.id ||
            ($0.type == new.type && $0.amount == new.amount && $0.source != new.source &&
             abs($0.time.timeIntervalSince(new.time)) <= 30 * 60)
        }
    }
}
