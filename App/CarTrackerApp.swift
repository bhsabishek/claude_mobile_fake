import BackgroundTasks
import SwiftUI

@main
struct CarTrackerApp: App {
    @Environment(\.scenePhase) private var phase
    @StateObject private var store = Store.shared
    @StateObject private var tracker = TripTracker.shared
    private static let refreshID = "com.example.cartracker.refresh"

    init() {
        // Must run at launch so iOS can restart tracking in the background.
        TripTracker.shared.resume()
    }

    var body: some Scene {
        WindowGroup {
            ContentView().environmentObject(store).environmentObject(tracker)
        }
        .onChange(of: phase) { _, new in
            if new == .active { Task { await Gmail.shared.sync() } }
            if new == .background { Self.scheduleRefresh() }
        }
        .backgroundTask(.appRefresh(Self.refreshID)) {
            await Self.scheduleRefresh()
            await Gmail.shared.sync()
        }
    }

    static func scheduleRefresh() {
        let request = BGAppRefreshTaskRequest(identifier: refreshID)
        request.earliestBeginDate = Date(timeIntervalSinceNow: 3600)
        try? BGTaskScheduler.shared.submit(request)
    }
}
