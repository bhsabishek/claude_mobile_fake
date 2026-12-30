# Car Tracker (iPhone)

A native iPhone app for trips, estimated petrol use, mileage, petrol spend, and FASTag tolls and balance.
Data is stored only on the phone.

## Install (needs a Mac with Xcode 15 or later)
1. `brew install xcodegen`, then `xcodegen generate` in this folder.
2. Open `CarTracker.xcodeproj`. Under Signing & Capabilities pick your Apple ID team, and change the
   bundle identifier to something unique.
3. Connect your iPhone, select it, press Run.

With a free Apple ID the app stops opening after 7 days until you run it again from Xcode.
A paid Apple Developer account avoids that.

## One-time setup on the iPhone
1. **Location:** tap the button on the first screen, then choose **Always**.
2. **SMS:** Shortcuts app > Automation > New > Message. Set "Message Contains" to `FASTag`, choose
   **Run Immediately**, add the action **Log car message**, and set Message to **Shortcut Input**.
   Repeat for `petrol`, `fuel`, `Indian Oil`, `HPCL`, `BPCL`.
3. **Gmail:** in Google Cloud Console create a project, enable the Gmail API, set up the consent screen,
   add yourself as a test user, and create an OAuth client of type **iOS** with the app's bundle
   identifier. Paste the client ID into the app's Settings and tap Connect. While the consent screen is
   in "Testing", Google expires the sign-in after 7 days.
4. **Settings:** enter the current petrol price and your usual km/L.

## What is automatic, and its limits
- **Trips** start above 18 km/h and end after 5 minutes stopped. A bus or train ride is recorded too:
  swipe to delete it. The first few hundred metres can be missed. If you force-close the app,
  tracking may not restart until you open it.
- **Petrol used** is distance divided by mileage. Nothing reads the tank.
- **Litres** are the amount paid divided by the petrol price.
- **Mileage** improves when you swipe a fill in History and mark it **Full tank**.
- **FASTag balance** is whatever the latest message said.
- **Gmail** is checked when you open the app. iOS decides when background checks happen.
