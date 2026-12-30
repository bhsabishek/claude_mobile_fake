# Car Tracker

Trips, estimated petrol use, mileage, petrol spend and FASTag tolls and balance, for iPhone.
There are two versions: a **web app** (`docs/`, no Mac needed) and a native app (`App/`, needs a Mac).

## Web app

### Publish it
GitHub repo > Settings > Pages > Source: **Deploy from a branch**, pick the branch, folder **/docs**.
The address appears on that page after a minute or two. The page is public, but your data is stored
only in your own browser.

### On the iPhone
Open the address in Safari and allow location when asked. Set your petrol price and usual km/L.

- **Trips:** tap **Start tracking** and keep the page open with the screen on. To start it by itself,
  add a Shortcuts automation: CarPlay or car Bluetooth connects > **Open URL** `<address>#drive`.
- **SMS:** Shortcuts > Automation > Message contains `FASTag` > Run Immediately. Add **URL Encode**
  (input: Shortcut Input), then **Open URL** `<address>#sms=` followed by the encoded text.
  Repeat for `petrol`, `fuel`, `Indian Oil`, `HPCL`, `BPCL`. The phone must be unlocked for the page to open.
- **Gmail:** in Google Cloud Console enable the Gmail API, add yourself as a test user on the consent
  screen, and create an OAuth client of type **Web application**. Add `https://<your-user>.github.io`
  as a JavaScript origin and the full app address as a redirect URI. Paste the client ID into Settings
  and tap **Check Gmail**. Sign-in lasts about an hour.

Use it in Safari if you use the SMS automation: a Home Screen icon keeps separate data from Safari.
Safari can erase a site's data if it is not opened for a while, so tap **Back up data** now and then.

### Limits
- No GPS while the page is closed, in the background, or the screen is locked.
- Petrol used is distance divided by mileage. Litres are amount paid divided by petrol price.
- FASTag balance is whatever the last message said.

Tests: `node --test web-test/*.test.js`

## Native app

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
