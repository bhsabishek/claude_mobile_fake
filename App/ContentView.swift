import CarCore
import SwiftUI

struct ContentView: View {
    var body: some View {
        TabView {
            DashboardView().tabItem { Label("Car", systemImage: "car") }
            HistoryView().tabItem { Label("History", systemImage: "list.bullet") }
            SettingsView().tabItem { Label("Settings", systemImage: "gear") }
        }
    }
}

private func rupees(_ value: Double) -> String { "₹" + value.formatted(.number.precision(.fractionLength(0))) }
private func one(_ value: Double) -> String { value.formatted(.number.precision(.fractionLength(1))) }
private func two(_ value: Double) -> String { value.formatted(.number.precision(.fractionLength(2))) }

struct DashboardView: View {
    @EnvironmentObject var store: Store
    @EnvironmentObject var tracker: TripTracker

    var body: some View {
        let stats = store.stats
        NavigationStack {
            List {
                if tracker.permission != .authorizedAlways {
                    Section {
                        Button("Allow location \"Always\" for automatic trips") { tracker.requestPermission() }
                        Link("Or change it in Settings", destination: URL(string: UIApplication.openSettingsURLString)!)
                    }
                }
                Section(tracker.detector.isDriving ? "Current trip" : "Last trip") {
                    if tracker.detector.isDriving {
                        trip(tracker.detector.km, stats.mileage)
                    } else if let last = store.trips.first {
                        trip(last.km, stats.mileage)
                    } else {
                        Text("No trips yet")
                    }
                }
                Section("Mileage") {
                    LabeledContent("Average", value: one(stats.mileage) + " km/L")
                    LabeledContent("Based on", value: stats.mileageBasis)
                    LabeledContent("Distance tracked", value: one(stats.totalKm) + " km")
                }
                Section("FASTag") {
                    LabeledContent("Balance", value: stats.fastagBalance.map(rupees) ?? "Unknown")
                    LabeledContent("Tolls recorded", value: rupees(stats.tollTotal))
                }
                Section("Petrol") {
                    LabeledContent("Spent", value: rupees(stats.fuelSpend))
                    if let fill = stats.lastFill {
                        LabeledContent("Last fill", value: "\(rupees(fill.amount)), \(one(fill.litres ?? 0)) L")
                    }
                }
            }
            .navigationTitle("My car")
        }
    }

    @ViewBuilder
    private func trip(_ km: Double, _ mileage: Double) -> some View {
        LabeledContent("Distance", value: one(km) + " km")
        LabeledContent("Petrol used (estimate)", value: two(km / mileage) + " L")
        LabeledContent("Cost (estimate)", value: rupees(km / mileage * store.petrolPrice))
    }
}

struct HistoryView: View {
    @EnvironmentObject var store: Store

    var body: some View {
        NavigationStack {
            List {
                Section("Payments") {
                    ForEach(store.events) { event in
                        LabeledContent {
                            Text(rupees(event.amount))
                        } label: {
                            Text(event.type.rawValue.capitalized + (event.fullTank ? " (full tank)" : ""))
                            Text(event.time.formatted()).font(.caption)
                        }
                        .swipeActions {
                            Button("Delete", role: .destructive) { store.delete(event: event) }
                            if event.type == .fuel {
                                Button("Full tank") { store.toggleFullTank(event) }
                            }
                        }
                    }
                }
                Section("Trips") {
                    ForEach(store.trips) { trip in
                        LabeledContent(trip.start.formatted(), value: one(trip.km) + " km")
                            .swipeActions {
                                Button("Delete", role: .destructive) { store.delete(trip: trip) }
                            }
                    }
                }
            }
            .navigationTitle("History")
        }
    }
}

struct SettingsView: View {
    @EnvironmentObject var store: Store
    @ObservedObject private var gmail = Gmail.shared
    @State private var clientID = Gmail.shared.clientID
    @State private var pasted = ""
    @State private var result = ""

    var body: some View {
        NavigationStack {
            Form {
                Section("Car") {
                    LabeledContent("Petrol ₹/L") {
                        TextField("Price", value: $store.petrolPrice, format: .number).keyboardType(.decimalPad)
                    }
                    LabeledContent("Default km/L") {
                        TextField("Mileage", value: $store.defaultMileage, format: .number).keyboardType(.decimalPad)
                    }
                }
                Section("Gmail") {
                    if gmail.connected {
                        Button("Check now") { Task { await gmail.sync() } }
                        Button("Disconnect", role: .destructive) { gmail.disconnect() }
                    } else {
                        TextField("Google iOS client ID", text: $clientID)
                            .textInputAutocapitalization(.never).autocorrectionDisabled()
                        Button("Connect Gmail") {
                            gmail.clientID = clientID
                            Task { await gmail.connect() }
                        }
                        .disabled(!clientID.hasSuffix(".apps.googleusercontent.com"))
                    }
                    if !gmail.status.isEmpty { Text(gmail.status).font(.caption) }
                }
                Section("Add a message by hand") {
                    TextField("Paste SMS text", text: $pasted, axis: .vertical)
                    Button("Add") {
                        result = store.add(message: pasted, source: .manual)
                        pasted = ""
                    }
                    .disabled(pasted.isEmpty)
                    if !result.isEmpty { Text(result).font(.caption) }
                }
            }
            .scrollDismissesKeyboard(.immediately)
            .navigationTitle("Settings")
        }
    }
}
