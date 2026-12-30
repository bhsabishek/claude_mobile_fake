import CarCore
import CoreLocation
import Foundation

/// Waits on low-power location changes, then uses GPS while the car is moving.
@MainActor
final class TripTracker: NSObject, ObservableObject, CLLocationManagerDelegate {
    static let shared = TripTracker()

    @Published private(set) var detector = TripDetector()
    @Published private(set) var permission: CLAuthorizationStatus = .notDetermined
    private let manager = CLLocationManager()
    private var usingGPS = false
    private var lastDriving = Date.now
    private var timer: Timer?
    private let key = "openTrip"

    private override init() {
        super.init()
        if let saved = UserDefaults.standard.data(forKey: key),
           let value = try? JSONDecoder().decode(TripDetector.self, from: saved) {
            detector = value
        }
        manager.delegate = self
        manager.activityType = .automotiveNavigation
        manager.desiredAccuracy = kCLLocationAccuracyBest
        manager.pausesLocationUpdatesAutomatically = false
        permission = manager.authorizationStatus
    }

    func requestPermission() {
        if permission == .notDetermined { manager.requestWhenInUseAuthorization() }
        else { manager.requestAlwaysAuthorization() }
    }

    func resume() {
        guard permission == .authorizedAlways || permission == .authorizedWhenInUse else { return }
        manager.allowsBackgroundLocationUpdates = true
        manager.startMonitoringSignificantLocationChanges()
        startGPS()
    }

    private func startGPS() {
        lastDriving = .now
        guard !usingGPS else { return }
        usingGPS = true
        manager.startUpdatingLocation()
        timer = Timer.scheduledTimer(withTimeInterval: 30, repeats: true) { _ in
            Task { @MainActor in TripTracker.shared.tick() }
        }
    }

    private func tick() {
        finish(detector.checkStop(now: .now))
        // Nothing has moved for a while: drop back to low-power monitoring.
        if !detector.isDriving && Date.now.timeIntervalSince(lastDriving) > 180 {
            usingGPS = false
            manager.stopUpdatingLocation()
            timer?.invalidate()
        }
    }

    private func finish(_ trip: Trip?) {
        if let trip { Store.shared.add(trip) }
        UserDefaults.standard.set(try? JSONEncoder().encode(detector), forKey: key)
    }

    private func handle(_ locations: [CLLocation]) {
        for l in locations {
            let trip = detector.add(Fix(time: l.timestamp, lat: l.coordinate.latitude,
                                        lon: l.coordinate.longitude, speed: max(l.speed, 0),
                                        accuracy: l.horizontalAccuracy))
            if detector.isDriving { lastDriving = .now }
            finish(trip)
        }
        // A significant-change wake-up: check with GPS whether we are driving.
        if !usingGPS { startGPS() }
    }

    nonisolated func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
        Task { @MainActor in self.handle(locations) }
    }

    nonisolated func locationManagerDidChangeAuthorization(_ manager: CLLocationManager) {
        let status = manager.authorizationStatus
        Task { @MainActor in
            self.permission = status
            self.resume()
        }
    }
}
