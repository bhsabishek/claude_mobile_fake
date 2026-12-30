import XCTest
@testable import CarCore

final class CarCoreTests: XCTestCase {
    private func t(_ s: Double) -> Date { Date(timeIntervalSince1970: s) }

    func testToll() {
        XCTAssertEqual(
            MessageParser.parse("Rs.85.00 deducted from your FASTag at Kherki Daula Toll Plaza. Available balance: Rs.415.50"),
            ParsedMessage(type: .toll, amount: 85, balance: 415.5))
    }

    func testBalanceFirstIsNotTheAmount() {
        XCTAssertEqual(MessageParser.parse("FASTag balance Rs 300. Toll of Rs 60 paid."),
                       ParsedMessage(type: .toll, amount: 60, balance: 300))
    }

    func testRechargeAndFuel() {
        XCTAssertEqual(MessageParser.parse("Your FASTag has been recharged with INR 1,000")?.type, .recharge)
        let fuel = MessageParser.parse("INR 2,000.00 spent on your card at INDIAN OIL. Avl bal Rs 9,000")
        XCTAssertEqual(fuel?.type, .fuel)
        XCTAssertEqual(fuel?.amount, 2000)
    }

    func testNonTransactionsAreIgnored() {
        XCTAssertNil(MessageParser.parse("Offer! Get Rs 100 cashback on petrol paid by card"))
        XCTAssertNil(MessageParser.parse("123456 is your OTP for Rs 500 at Shell"))
        XCTAssertNil(MessageParser.parse("Rs 500 debited for groceries"))
    }

    func testDuplicate() {
        let sms = Event(time: t(0), type: .toll, amount: 85, source: .sms)
        XCTAssertTrue(Stats.isDuplicate(Event(time: t(60), type: .toll, amount: 85, source: .gmail), in: [sms]))
        XCTAssertFalse(Stats.isDuplicate(Event(time: t(60), type: .toll, amount: 85, source: .sms), in: [sms]))
    }

    func testMileageFromFullTanks() {
        let fills = [1.0, 10].map {
            Event(time: t($0), type: .fuel, amount: 2000, litres: 20, fullTank: true, source: .sms)
        }
        let stats = Stats(events: fills, trips: [Trip(start: t(2), end: t(5), km: 300)], defaultMileage: 18)
        XCTAssertEqual(stats.mileage, 15)
    }

    func testTripStartsAndStops() {
        var d = TripDetector()
        for i in 0...60 {   // one minute at about 11 m/s heading north
            XCTAssertNil(d.add(Fix(time: t(Double(i)), lat: 12 + Double(i) * 0.0001, lon: 77, speed: 11, accuracy: 5)))
        }
        XCTAssertTrue(d.isDriving)
        XCTAssertNil(d.checkStop(now: t(200)))
        let trip = d.checkStop(now: t(400))
        XCTAssertEqual(trip?.km ?? 0, 0.667, accuracy: 0.01)
        XCTAssertFalse(d.isDriving)
    }

    func testWalkingDoesNotStartATrip() {
        var d = TripDetector()
        _ = d.add(Fix(time: t(0), lat: 12, lon: 77, speed: 1.4, accuracy: 5))
        XCTAssertFalse(d.isDriving)
    }
}
