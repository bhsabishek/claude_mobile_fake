import Foundation

public struct Fix {
    public let time: Date
    public let lat, lon, speed, accuracy: Double   // speed in m/s, accuracy in metres

    public init(time: Date, lat: Double, lon: Double, speed: Double, accuracy: Double) {
        self.time = time; self.lat = lat; self.lon = lon; self.speed = speed; self.accuracy = accuracy
    }
}

/// Starts a trip at driving speed and ends it after a long enough stop.
public struct TripDetector: Codable {
    public static let startSpeed = 5.0        // 18 km/h
    public static let movingSpeed = 2.0
    public static let stopAfter = 300.0       // 5 minutes
    public static let minimumKm = 0.3

    public private(set) var startTime: Date?
    private var lastMoved: Date?
    private var lastLat = 0.0, lastLon = 0.0
    public private(set) var km = 0.0

    public init() {}
    public var isDriving: Bool { startTime != nil }

    /// Feed every GPS fix here. Returns a finished trip when one ends.
    public mutating func add(_ fix: Fix) -> Trip? {
        guard fix.accuracy >= 0, fix.accuracy <= 50 else { return nil }
        let finished = checkStop(now: fix.time)
        if startTime == nil {
            guard fix.speed >= Self.startSpeed else { return finished }
            startTime = fix.time; lastMoved = fix.time; km = 0
            lastLat = fix.lat; lastLon = fix.lon
            return finished
        }
        let step = Self.distanceKm(lastLat, lastLon, fix.lat, fix.lon)
        // Ignore GPS jitter while standing still.
        if fix.speed >= Self.movingSpeed || step * 1000 > max(100, fix.accuracy * 2) {
            km += step; lastLat = fix.lat; lastLon = fix.lon; lastMoved = fix.time
        }
        return finished
    }

    /// Call periodically too, in case GPS goes quiet after parking.
    public mutating func checkStop(now: Date) -> Trip? {
        guard let moved = lastMoved, now.timeIntervalSince(moved) >= Self.stopAfter else { return nil }
        return finish()
    }

    public mutating func finish() -> Trip? {
        guard let start = startTime, let end = lastMoved else { return nil }
        let trip = Trip(start: start, end: end, km: km)
        startTime = nil; lastMoved = nil; km = 0
        return trip.km >= Self.minimumKm ? trip : nil
    }

    static func distanceKm(_ lat1: Double, _ lon1: Double, _ lat2: Double, _ lon2: Double) -> Double {
        let r = Double.pi / 180
        let h = pow(sin((lat2 - lat1) * r / 2), 2) +
            cos(lat1 * r) * cos(lat2 * r) * pow(sin((lon2 - lon1) * r / 2), 2)
        return 2 * 6371 * asin(sqrt(h))
    }
}
