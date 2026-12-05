# Project pages: media to collect

The product pages (`/huddle/`, `/trippify/`, `/medibook/`, `/vchat/`, `/live-location/`, `/dev-workflow-skills/`, `/shorts-dashboard/`) currently show drawn placeholder screens inside a CSS phone frame. The frame stays; send plain screen captures only.

Every placeholder is marked in the HTML with the comment `placeholder mockup`. Search for it to find them.

When the files are ready, put them in `assets/images/projects/` with the names below (or hand them over), then ask Claude to compress them, swap them in and check every page on desktop and mobile.

## Screenshots

### Huddle (Android, light mode)

| # | File | Screen | Used in |
|---|---|---|---|
| 1 | `huddle-tasks.png` | Tasks list, 4-6 tasks: a mix of open and done, at least one with a group, a due chip if available | Hero (front phone) and "Shared tasks" section |
| 2 | `huddle-expenses.png` | Expenses dashboard with the donut chart and 3+ expenses | Hero (back phone) and "Split expenses" section |
| 3 | `huddle-offline.png` | The app offline (airplane mode) showing a pending-sync state, if the app has one | "Keep going with no signal" section |

If Huddle has no visible offline or pending-sync state, use the Journal or Groups screen for #3 instead and rewrite that section to match.

### Trippify (dark mode, matching the page)

| # | File | Screen | Used in |
|---|---|---|---|
| 4 | `trippify-chat.png` | A trip's group chat, 5-6 messages from 2-3 people, including one of yours | "Every trip gets its own chat room" |
| 5 | `trippify-trips.png` | "Your Trips" home with 3 trips that have cover photos | "All your trips, at a glance" |
| 6 | `trippify-friends.png` | Friends screen with 2-3 friends (Requests tab with a pending request is a bonus) | "Bring your people along" |

The hero keeps the existing README collage (`trippify.jpg`).

### MediBook (light mode)

The page's second phone currently shows a doctor's weekly schedule, but that screen does not exist in the app ("Set Available Slots" does nothing and the dashboard numbers are hardcoded). So:

| # | File | Screen | Used in |
|---|---|---|---|
| 7 | `medibook-doctors.png` | Patient home: the doctor directory with 3+ doctors | Hero (front phone) and "For patients" section |
| 8 | `medibook-signup.png` | Sign-up with the patient / doctor switch on Doctor, so hospital and designation fields show | Hero (back phone) and "For doctors" section |

When #8 goes in, reword the "For doctors: Set your week once" section around doctor accounts, since the schedule screen is not built yet.

### VChat (dark mode, matching the page)

| # | File | Screen | Used in |
|---|---|---|---|
| 11 | `vchat-chats.png` | Chat list with 3+ chats, one showing an unread count (a "typing..." row is a bonus) | Hero (front phone) and "Chat list" section |
| 12 | `vchat-chat.png` | A chat with 4-6 messages from both sides, ideally with the typing indicator visible | Hero (back phone) and "Messaging" section |

When voice messages ship, add a capture of a chat with a voice note and take "Send a voice note" out of "Coming next".

### AI Shorts dashboard (desktop, not mobile)

| # | File | Screen |
|---|---|---|
| 9 | `shorts-dashboard.png` | Jobs page in the browser at about 1440px wide, ideally with one job running and logs visible |

Blur or crop out the address bar, hostnames, file paths and anything identifying the machine before using it. The repo is private.

### flutter_live_location (optional)

| # | File | Screen |
|---|---|---|
| 10 | `live-location.png` | The example app tracking. Optional: the animated map placeholder already works |

## How to capture

- **Resolution:** native phone resolution (for example 1080x2400 Android, 1179x2556 iPhone), PNG. No cropping or resizing; they get compressed for the web.
- **Status bar:** keep it, since it makes the frame look real. Clean it first: full battery, no notification icons. Android Developer options has System UI demo mode for this.
- **No real personal data:** use test accounts with made-up names and emails, especially for Trippify friends and chat.
- **One device per app,** so the phones look consistent side by side.
- **Check the Trippify README collage:** it shows a real-looking `@gmail.com` address. Make sure that one is fine to be public.

## Other media and info

- [ ] Trippify logo, 512x512 PNG or larger (ideally the launcher icon). The page uses a paper-plane placeholder.
- [ ] MediBook logo, 512x512 PNG or larger. The page uses a heart-pulse placeholder.
- [ ] VChat logo, 512x512 PNG or larger. The page uses a chat-bubble placeholder.
- [ ] Huddle Google Play link, if the app is live (adds a "Get it on Google Play" button).
- [ ] Decide: keep MediBook on the site or remove it until booking works.

## Issues found in the project repos (not fixed, worth doing)

- **Trippify:** the home screen loads the whole `trips` collection, so every user sees every trip, and there are no Firestore security rules in the repo. Fix before highlighting it in interviews.
- **flutter_live_location:** `isLocationEnabled` needs Android API 28, but minSdk is 21, so it likely crashes on Android 8 and below. Cancelling one stream also stops native tracking for both.
- **Employer name in personal repos:** the live_location podspec lists a Stunntech work email as author, and the MediBook backend `package.json` lists "Stunt Tech Innovations".
- **MediBook:** `password_text_form_field.dart` uses a `GestureDetector`.

## Repo housekeeping

- [ ] Merge PR #6 with squash to hide the duplicate commit message (`9763961` and `8fafaad`).
- [ ] Archive the old `Trippify` repo (duplicate of `trip-management-app`).
- [ ] PR #5 (Huddle delete-account) is still open and separate from this work.
