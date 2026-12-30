// swift-tools-version:5.9
import PackageDescription

let package = Package(
    name: "CarCore",
    platforms: [.iOS(.v17), .macOS(.v14)],
    products: [.library(name: "CarCore", targets: ["CarCore"])],
    targets: [
        .target(name: "CarCore"),
        .testTarget(name: "CarCoreTests", dependencies: ["CarCore"]),
    ]
)
