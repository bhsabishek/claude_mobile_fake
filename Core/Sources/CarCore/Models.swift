import Foundation

public enum EventType: String, Codable { case toll, recharge, fuel }
public enum Source: String, Codable { case sms, gmail, manual }

public struct Event: Codable, Identifiable, Equatable {
    public var id: String
    public var time: Date
    public var type: EventType
    public var amount: Double
    public var balance: Double?
    public var litres: Double?
    public var fullTank: Bool
    public var source: Source

    public init(id: String = UUID().uuidString, time: Date, type: EventType, amount: Double,
                balance: Double? = nil, litres: Double? = nil, fullTank: Bool = false, source: Source) {
        self.id = id; self.time = time; self.type = type; self.amount = amount
        self.balance = balance; self.litres = litres; self.fullTank = fullTank; self.source = source
    }
}

public struct Trip: Codable, Identifiable, Equatable {
    public var id: UUID
    public var start: Date
    public var end: Date
    public var km: Double

    public init(id: UUID = UUID(), start: Date, end: Date, km: Double) {
        self.id = id; self.start = start; self.end = end; self.km = km
    }
}
