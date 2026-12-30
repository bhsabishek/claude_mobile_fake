import AppIntents

/// Used by a Shortcuts automation: "When I receive a message" -> this action.
struct LogMessageIntent: AppIntent {
    static var title: LocalizedStringResource = "Log car message"
    static var description = IntentDescription("Reads a FASTag or petrol message and records it.")

    @Parameter(title: "Message")
    var message: String

    @MainActor
    func perform() async throws -> some IntentResult & ProvidesDialog {
        let result = Store.shared.add(message: message, source: .sms)
        return .result(dialog: "\(result)")
    }
}
