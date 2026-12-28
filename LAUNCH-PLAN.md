# Steadily: Go-Live Plan

The full path from the current code to a public launch on Google Play, the App Store and the web. Work through it top to bottom: each part depends on the parts before it.

Status checked against the code on 2026-12-05.

---

## 0. Where the project stands

| Area | State |
|---|---|
| Mobile app (Expo 58, RN 0.88) | Main modules work: My Day, routines, journal, meals, mood, expenses, calendar, reviews, assistant |
| Backend (Express 5 + MongoDB) | Live at `https://steadily-app.onrender.com`; `vercel.json` also exists |
| Website (Next.js) | Built; domain is still a placeholder (`website/app/site.ts`: `https://steadily.app`) |
| EAS | `development` and `preview` (APK) profiles only; no `production` profile |
| iOS | No `ios.bundleIdentifier` in `app.json`; never built |
| Analytics / crash reporting | None |
| Push notifications | Backend sends via Expo Push, but the app never registers a push token |
| Docs | `V1-STATUS.md` is corrupted (contains only `hid`); every file in `docs/` is empty |

---

## 1. Feature work that must be finished

### 1.1 Blockers: stores will reject the app or users will hit broken flows

1. **Account deletion inside the app.** Required by Google Play and Apple (App Store guideline 5.1.1(v)). The backend already has `DELETE /users/me`; the app has no button for it.
   - Profile → "Delete account" → confirm dialog → call API → clear `tickora.token` → go to login.
   - Also publish a web page `https://<domain>/delete-account` explaining how to delete. Google Play asks for this URL.
2. **Forgot password.** There is no reset flow. Users who forget their password lose their data.
   - Backend: `POST /auth/forgot-password` (email a 6-digit code or link, 15-minute expiry) and `POST /auth/reset-password`.
   - Needs an email provider (Resend, Brevo, or Amazon SES). Use a sender on your own domain, e.g. `no-reply@<domain>`.
3. **Change password screen.** The backend has `POST /auth/change-password`; the app has no screen for it.
4. **Push notifications on the device.** Reminders only appear inside the app today.
   - `npx expo install expo-notifications expo-device` (expo-device is already installed).
   - After login: ask permission, get the Expo push token, `POST /users/me/push-tokens`.
   - On logout: `DELETE /users/me/push-tokens`.
   - Android needs FCM credentials (see section 3.3). iOS needs an APNs key (EAS creates it).
   - Handle a notification tap: open the `link` in the payload with `router.push`.
5. **Photo uploads.** Proof photos and journal photos are stored as local device URIs. They disappear on reinstall and never reach other devices.
   - Upload the file to `POST /uploads` and save the returned URL.
   - Render's disk is wiped on every deploy. Move upload storage to Cloudflare R2, Amazon S3 or Cloudinary before launch.
6. **Groups.** The Groups tab is visible but `groups-store.ts` is demo data and the backend has no groups module.
   - Either hide it for v1 (move `groups.tsx` out of `(tabs)`; `href: null` redirects in this expo-router version), or build the backend and real-time chat first. Recommended: hide it for v1.
7. **Privacy policy and terms links inside the app.** Profile → "Privacy policy", "Terms of use", "Contact support". Both stores check this.
8. **Remove unused permissions.** `android.permission.RECORD_AUDIO` is declared. If no feature records audio, remove it. If one does, be ready to justify it in the Play Console.
9. **Restore `V1-STATUS.md`.** It is corrupted. Rewrite it from this file's section 1 so the team knows what is hidden.

### 1.2 Should be done before launch

- **Profile photo.** The profile shows initials only. Add a picker on Edit profile, upload it, store `avatarUrl` on the user, and show it on Home, Profile and the header avatar.
- **Email verification** after sign-up (same email provider as forgot password).
- **Offline state.** Show a small banner when a write fails because there is no network.
- **Rate the app prompt.** `expo-store-review`, shown after a user's 7th completed day, never more than once per 90 days.
- **Onboarding.** 3 screens before sign-up: what Steadily does, the daily routine, notifications permission (explain why before the system asks).
- **Empty-state copy and error messages.** Check every screen with a brand-new account.
- **Currency.** Confirm the user can pick a currency and that `₹` is not hard-coded where it should follow the setting.

### 1.3 Can wait until after launch

- Real AI assistant. Today it is rule-based (`backend/src/modules/ai-assistant/assistant.ts`), which is safe and cheap. An LLM version needs a privacy-policy update and per-user cost limits.
- Groups and chat.
- Google / Apple sign-in. If you add Google sign-in on iOS, Apple requires Sign in with Apple too.
- Home-screen widgets, Wear OS, tablet layout.
- Data export (JSON/CSV). This is good to have under India's DPDP Act and GDPR.

---

## 2. Backend production setup

1. **Database.** MongoDB Atlas. Use an M10 or higher for production, or M0/Flex only for a soft launch. Turn on backups. Restrict network access to the host's IPs if the plan allows it.
2. **Hosting.** Pick one host and delete the other's config:
   - **Render** (current): a paid instance (Starter or higher) so it does not sleep. A sleeping free instance makes the first sync take 30–60 s. Reminders run in-process with `JOBS_ENABLED=true`.
   - **Vercel**: needs a scheduler calling `GET /cron/reminders` with `CRON_SECRET` every minute. Vercel Hobby cron only runs once a day, so this needs Pro or an external cron (cron-job.org, GitHub Actions).
3. **Custom API domain.** `api.<domain>` pointing to the host. Then change `EXPO_PUBLIC_API_URL` in `eas.json`.
4. **Environment variables.** `MONGODB_URI`, a fresh `JWT_SECRET` (48 random bytes), `CORS_ORIGINS=https://<domain>`, `CRON_SECRET`, email-provider key, storage keys. Never reuse the dev secret.
5. **Never seed the demo account in production.**
6. **Monitoring.**
   - Uptime: Better Stack or UptimeRobot, pinging a health route every minute, alerting by email.
   - Errors: Sentry for Node (free tier), or log drains on the host.
7. **Security checks.** Helmet and rate limiting are already in place. Also confirm:
   - Uploads check the file type and size, and a user can only read their own files (the `/:userId/:file` route).
   - Swagger `/api/docs` is disabled or password-protected in production.
   - JWT lifetime: 30 days today. Fine for v1.

---

## 3. Firebase

Firebase gives you three things here: Analytics, Crashlytics and FCM (which Android push needs even through Expo).

### 3.1 Create the project

1. https://console.firebase.google.com → Add project → name `Steadily`. Turn on Google Analytics and create a new GA4 property.
2. Add an **Android app**: package `com.malvika04.steadily`. Download `google-services.json`.
3. Add an **iOS app**: bundle ID (choose one now, e.g. `com.malvika04.steadily`; add it to `app.json` as `ios.bundleIdentifier`). Download `GoogleService-Info.plist`.
4. Put both files in `mobile/` and reference them in `app.json`:
   ```json
   "android": { "googleServicesFile": "./google-services.json" },
   "ios": { "googleServicesFile": "./GoogleService-Info.plist", "bundleIdentifier": "com.malvika04.steadily" }
   ```
   These files hold client keys, not secrets. They may be committed. If you prefer not to, use EAS file environment variables.

### 3.2 Analytics and Crashlytics in the app

The app uses a dev client, so native Firebase modules work (they do not work in Expo Go).

```bash
npx expo install @react-native-firebase/app @react-native-firebase/analytics @react-native-firebase/crashlytics expo-build-properties
```

`app.json` plugins:

```json
"@react-native-firebase/app",
"@react-native-firebase/crashlytics",
["expo-build-properties", { "ios": { "useFrameworks": "static" } }]
```

Then rebuild with EAS. Check the current `@react-native-firebase` docs for the Expo 58 setup notes before building: the iOS settings change between releases.

Alternative if Firebase native setup causes trouble: Sentry (`@sentry/react-native`) for crashes and PostHog for analytics. Both have Expo plugins.

### 3.3 FCM for Android push

1. Firebase Console → Project settings → Service accounts → Generate new private key (JSON).
2. `eas credentials` → Android → production → Google Service Account → "Push Notifications (FCM V1)" → upload that JSON.
3. **This key is a secret.** Never commit it. Store it only in EAS and a password manager.

### 3.4 Events to track

Keep it small. Every event must be useful for a decision.

| Event | When | Parameters |
|---|---|---|
| `sign_up` | Account created | `method: 'email'` |
| `login` | Login succeeded | `method` |
| `onboarding_complete` | Last onboarding screen | none |
| `routine_created` | First and later routines saved | `activity_count` |
| `activity_completed` | Checkbox ticked | `category`, `on_time: bool` |
| `activity_missed` | Marked missed | `reason` |
| `mood_logged` | Mood saved | `mood` |
| `journal_entry_saved` | Journal saved | `has_photo: bool` |
| `expense_added` | Expense saved | `category` (never the amount) |
| `review_opened` | Daily/monthly review viewed | `type` |
| `assistant_used` | Assistant question asked | none |
| `notification_opened` | Push tapped | `category` |
| `account_deleted` | Deletion confirmed | none |

Screen views: log `screen_view` on every route change from the root layout.

**Never send** names, emails, journal text, expense amounts or mood notes to analytics. Declare what you do send in the Data safety form and Apple privacy labels (section 6).

Key numbers to watch in the first month: day-1 / day-7 / day-30 retention, % of sign-ups who create a routine, average completed activities per active day, crash-free users (target above 99.5%).

---

## 4. Website

### 4.1 Domain and hosting

1. Buy the domain (check `steadily.app`, `getsteadily.app`, `steadilyapp.com`). `.app` domains need HTTPS, which Vercel handles.
2. Deploy `website/` on Vercel. Add the domain. Set `SITE` in `website/app/site.ts` to the real URL.
3. Email on the domain: `support@`, `privacy@`, `no-reply@` (Zoho Mail free tier, Google Workspace, or Cloudflare Email Routing for forwarding only).

### 4.2 Pages the site must have

| Page | Why |
|---|---|
| `/` | Landing (done) |
| `/privacy` | Required by both stores (exists; review the text in section 7) |
| `/terms` | Terms of use |
| `/delete-account` | Required URL in the Play Console |
| `/support` | Support URL, required by App Store Connect |
| `/.well-known/assetlinks.json` | Android App Links (opens `https://<domain>/...` links in the app) |
| `/.well-known/apple-app-site-association` | iOS Universal Links |

### 4.3 Meta tags and SEO

Already present: title, description, keywords, Open Graph, Twitter card, `og-image.png`, robots, sitemap, manifest.

Still to do:

- Replace the placeholder domain so `metadataBase`, canonical URLs and the sitemap are correct.
- Add JSON-LD `SoftwareApplication` schema to the home page: name, `operatingSystem: "Android, iOS"`, `applicationCategory: "LifestyleApplication"`, offers (price 0), and later `aggregateRating`.
- Add store badges and links once the listings are live. Add `<meta name="apple-itunes-app" content="app-id=XXXXXXXX">` for the iOS Smart App Banner.
- Check the OG image with the Facebook Sharing Debugger, LinkedIn Post Inspector and https://www.opengraph.xyz.
- Google Search Console: verify the domain (DNS TXT), submit `sitemap.xml`.
- Bing Webmaster Tools: import from Search Console.

### 4.4 Website analytics and the Meta Pixel

- **GA4**: use the same GA4 property as Firebase (add a web data stream). Install with `@next/third-parties/google` (`<GoogleAnalytics gaId="G-..." />`).
- **Meta Pixel**: only needed if you will run Meta (Facebook/Instagram) ads. Create it in Meta Events Manager. Track `PageView` and a custom `StoreClick` event on the store buttons.
- **Cookie consent**: needed for EU/UK visitors when GA4 or the Pixel load. Use a consent banner with Google Consent Mode v2. For an India-only audience, still disclose it in the privacy policy.
- Add UTM parameters to every link you post: `?utm_source=instagram&utm_medium=social&utm_campaign=launch`.

---

## 5. App builds and release setup (EAS)

1. Add a `production` profile to `mobile/eas.json`:
   ```json
   "production": {
     "autoIncrement": true,
     "env": { "EXPO_PUBLIC_API_URL": "https://api.<domain>" },
     "android": { "buildType": "app-bundle" }
   }
   ```
   And a `submit.production` block when you are ready for `eas submit`.
2. `app.json` additions:
   - `ios.bundleIdentifier`, `ios.supportsTablet: false` (unless you test iPad), `ios.infoPlist.ITSAppUsesNonExemptEncryption: false` (HTTPS only, so no export-compliance paperwork).
   - iOS permission strings for photos and camera (already set through the `expo-image-picker` plugin) and for notifications.
3. Version: `version` in `app.json` is the public version (`1.0.0`). Build numbers increment remotely (`appVersionSource: remote`).
4. Builds:
   ```bash
   eas build --platform android --profile production
   eas build --platform ios --profile production
   ```
5. Later fixes to JS only: set up `expo-updates` and `eas update` for over-the-air fixes. Native changes still need a store release.

---

## 6. Store publishing requirements

### 6.1 Google Play

**Account**
- Google Play Console developer account: USD 25 one-time. Identity verification takes a few days.
- A new **personal** account must run a **closed test with at least 12 testers for 14 continuous days** before it can apply for production. An **organization** account (needs a D-U-N-S number) skips this. Plan the 14 days into the timeline.

**App setup in Play Console**
- App name `Steadily`, default language, app or game: App, free.
- Category: Lifestyle (or Productivity). Tags: habit tracker, planner, journal.
- Contact email and website. Privacy policy URL.
- **App access**: give reviewers a working test login (create a dedicated reviewer account with sample data).
- **Ads**: declare "No ads".
- **Content rating**: IARC questionnaire. Expect Everyone / 3+ unless groups chat is on (user-to-user chat raises it).
- **Target audience**: 18+ (or 13+). Avoid choosing under-13: it triggers the Families policy.
- **Data safety form** (see 6.3).
- **Account deletion**: the in-app path plus the `/delete-account` URL.
- **Government apps / financial features / health**: answer No. Expense tracking for personal records is not a financial service.
- **Target API level**: Play requires a recent Android API level for new apps. Expo 58 targets a current level. Confirm in the Play Console pre-launch report.

**Store listing assets**

| Asset | Spec |
|---|---|
| App icon | 512 × 512 PNG, 32-bit, max 1 MB |
| Feature graphic | 1024 × 500 PNG/JPG, no alpha |
| Phone screenshots | 2–8, PNG/JPG, 16:9 or 9:16, each side 320–3840 px. Use 1080 × 1920 or larger |
| Tablet screenshots | Optional (only if you support tablets) |
| Promo video | Optional, a YouTube URL (public or unlisted, ads off) |
| Short description | Max 80 characters |
| Full description | Max 4000 characters |

**Release path**
Internal testing (instant, up to 100 testers) → Closed testing (the 12 testers × 14 days) → Production with a **staged rollout** (start at 10–20%, watch Crashlytics, then 50%, then 100%).

Use **Play App Signing** (default). EAS manages the upload key; back it up with `eas credentials`.

### 6.2 Apple App Store

**Account**
- Apple Developer Program: USD 99 per year. An individual account shows your personal name as the seller. An organization account needs a D-U-N-S number.

**App Store Connect**
- Create the app with the bundle ID. Name, subtitle (30 characters), primary category Lifestyle or Productivity.
- Privacy policy URL, support URL, marketing URL (optional).
- **App Privacy** (nutrition labels): same data as the Play Data safety form.
- **Review information**: demo account login, phone and email, and notes explaining reminders and the rule-based assistant.
- Age rating questionnaire.
- Account deletion in-app (guideline 5.1.1(v)) is mandatory.
- If the app ever offers Google sign-in, Sign in with Apple must also be offered.

**Assets**

| Asset | Spec |
|---|---|
| Screenshots | Required for the 6.9" iPhone size (1320 × 2868 or 1290 × 2796 portrait). Up to 10. Smaller sizes scale from it |
| iPad screenshots | Only if `supportsTablet` is true |
| App preview video | Optional, 15–30 s, up to 3. Check the current resolution list in App Store Connect help before exporting |
| Promotional text | 170 characters, changeable without review |
| Description | 4000 characters |
| Keywords | 100 characters, comma-separated, no spaces after commas |

**Release path**
TestFlight internal testers (instant) → TestFlight external testers (short beta review) → Submit for review (usually 1–3 days) → Phased release over 7 days.

### 6.3 Data safety / App Privacy answers (draft)

| Data type | Collected | Purpose | Shared with third parties | Optional |
|---|---|---|---|---|
| Name, email | Yes | Account | No | No |
| Photos | Yes (proof photos, journal) | App functionality | No | Yes |
| Other user content (journal, moods, routines) | Yes | App functionality | No | No |
| Financial info: purchase history? | **No**. Expense notes are "Other user-generated content", not financial account data | | | |
| App interactions (analytics events) | Yes, if Firebase Analytics is on | Analytics | No (Google is a processor) | No |
| Crash logs, diagnostics | Yes, if Crashlytics is on | App functionality | No | No |
| Device or other IDs | Yes (push token, Firebase app instance ID) | Functionality, analytics | No | No |

Also declare: data is encrypted in transit (HTTPS), and users can request deletion (yes, in-app).

Recheck this table every time you add an SDK. Meta SDK or an LLM provider changes the answers.

---

## 7. Legal

- **Privacy policy**: who you are, what data is collected (the table above), why, where it is stored (MongoDB Atlas region, storage provider region), who processes it (Atlas, Render/Vercel, Firebase/Google, email provider), retention, how to delete, contact email, last-updated date.
- **India (DPDP Act 2023)**: clear consent at sign-up, a contact for grievances, delete data on request, notify users of breaches.
- **EU/UK users (GDPR)**: legal basis (contract for account data, consent for analytics), the right to access and export, and the cookie banner on the website.
- **Terms of use**: acceptable use, no medical or financial advice (mood and expense features), limitation of liability, account termination.
- **Sign-up screen**: "By continuing you agree to the Terms and Privacy Policy" with links.
- Have a lawyer or a reputable generator (Termly, iubenda) review the final text. This file is not legal advice.

---

## 8. Videos

### 8.1 What to produce

| Video | Length | Format | Used on |
|---|---|---|---|
| Store promo | 30 s | 16:9 landscape, 1920 × 1080, YouTube | Play listing |
| App Store preview | 15–30 s | Portrait, device resolution, captured on device | App Store |
| Launch reel | 20–40 s | 9:16, 1080 × 1920 | Instagram Reels, YouTube Shorts, WhatsApp Status |
| Feature shorts (×6) | 10–15 s each | 9:16 | One per module, posted over 2–3 weeks |
| Walkthrough | 2–3 min | 16:9 | YouTube, website, support |

### 8.2 Launch reel script (30 s)

1. 0–3 s: hook text on screen: "My days felt messy. So I built a calm one." Logo trail animation.
2. 3–10 s: My Day screen, ticking off activities, progress ring filling.
3. 10–16 s: mood check-in, then journal entry with a photo.
4. 16–22 s: expense added, expense report.
5. 22–27 s: daily review and insights.
6. 27–30 s: logo, "Steadily — free on Android and iOS", store badges.

### 8.3 How to record

- Android: `adb shell screenrecord /sdcard/demo.mp4` or the Android Studio emulator recorder. iOS: built-in screen recording or Xcode Simulator `xcrun simctl io booted recordVideo demo.mov`.
- Use the seeded demo account so the screens look full. Turn on Do Not Disturb. Set the clock to 9:41.
- Edit in CapCut or DaVinci Resolve. Use the brand colours (night purple `#3B1678`, sun `#FFC46B`) and the website fonts (Bricolage Grotesque, Plus Jakarta Sans).
- Use only royalty-free music (YouTube Audio Library, Pixabay Music). Burn in captions: most social video plays muted.
- App Store previews may only show the app's real UI and must not show hands or device frames.

---

## 9. Promotion

### 9.1 Before launch (2–4 weeks)

- Waitlist on the website (simple email form → Brevo/Mailchimp list).
- Recruit the 12+ closed testers: friends, family, college groups, r/AlphaAndBetaUsers, LinkedIn post. Ask each for one feedback note.
- Set up social handles with the same name on Instagram, YouTube, X and LinkedIn.
- Prepare all store screenshots with captions (one benefit per screenshot: "Plan your day in one place", "See what you missed and why", "Track mood and spending together").
- ASO keywords for the title and descriptions: daily planner, routine, habit tracker, journal, mood tracker, expense tracker, daily review.

### 9.2 Launch week

- Day 1: email the waitlist, post the launch reel on every channel, LinkedIn post telling the build story.
- Product Hunt launch (schedule for 12:01 am Pacific time; prepare gallery images and a first comment).
- Reddit: share in communities that allow self-promotion (r/SideProject, r/productivity weekly threads). Read each community's rules first.
- Indie Hackers post, relevant Discord/WhatsApp communities.
- Ask the first users for honest reviews in the store. Never offer rewards for reviews: both stores ban it.

### 9.3 After launch

- Post one feature short per week, plus "how I plan my day" style content.
- Answer every store review in the first weeks.
- Paid ads, only once day-7 retention is healthy (aim above 20%):
  - **Google App campaigns**: link Firebase to Google Ads, import `sign_up` as a conversion. Start with a small daily budget.
  - **Meta app ads**: create a Meta Business account and register the app in Meta for Developers. Install attribution needs the Meta SDK (`react-native-fbsdk-next`) or an MMP (AppsFlyer, Adjust). On iOS this requires the App Tracking Transparency prompt and changes your privacy labels.
- Monthly: check retention, the most-missed activity categories and crash-free rate. Decide the next feature from the data.

---

## 10. Ordered checklist

Follow this order. Items in the same step can run in parallel.

**Step 1: Foundations (week 1)**
- [ ] Buy the domain; set up support/privacy email.
- [ ] Apple Developer and Google Play Console accounts (verification takes days, start early).
- [ ] MongoDB Atlas production cluster with backups.
- [ ] Choose the backend host (Render paid or Vercel + cron); custom API domain.
- [ ] Restore `V1-STATUS.md`.

**Step 2: Blocker features (weeks 1–3)**
- [ ] Account deletion (app + web page).
- [ ] Forgot password and change password (+ email provider).
- [ ] Push token registration and notification taps.
- [ ] Photo uploads to cloud storage.
- [ ] Hide Groups for v1.
- [ ] Privacy, terms and support links in the app; terms consent at sign-up.
- [ ] Remove `RECORD_AUDIO` if unused.

**Step 3: Firebase and builds (week 3)**
- [ ] Firebase project, Android and iOS apps, config files.
- [ ] Analytics + Crashlytics; the event list in 3.4.
- [ ] FCM V1 key uploaded to EAS.
- [ ] `ios.bundleIdentifier`, production EAS profile, first production builds.

**Step 4: Website and legal (week 3–4)**
- [ ] Deploy the website on the real domain; update `SITE`.
- [ ] `/privacy`, `/terms`, `/delete-account`, `/support` pages.
- [ ] JSON-LD, Search Console, GA4 web stream, consent banner.
- [ ] `assetlinks.json` and `apple-app-site-association` (once app signing and Team ID are known).

**Step 5: Testing (weeks 4–6)**
- [ ] Play internal test → closed test with 12+ testers for 14 days.
- [ ] TestFlight internal → external.
- [ ] Test every flow with a brand-new account, on a slow network and offline, in light and dark mode, on a small Android phone.
- [ ] Fix crashes from Crashlytics.

**Step 6: Store listings (during testing)**
- [ ] Screenshots, feature graphic, icon, descriptions, keywords.
- [ ] Data safety form and App Privacy labels.
- [ ] Content rating, target audience, reviewer demo account.
- [ ] Promo video and launch reel.

**Step 7: Launch (week 6–7)**
- [ ] Submit to App Store review; apply for Play production access.
- [ ] Staged rollout on both stores.
- [ ] Store badges and Smart App Banner on the website.
- [ ] Launch-week promotion (section 9.2).

**Step 8: After launch**
- [ ] Watch crash-free rate and retention daily for 2 weeks.
- [ ] Reply to reviews.
- [ ] Plan v1.1 from section 1.2 and 1.3.

---

## 11. Accounts and keys to keep safe

Store every one of these in a password manager. Never commit them to git.

- Apple ID with 2FA, Google account for the Play Console (use a dedicated account, not a personal one).
- EAS account (`malvika04s-team`) and the Android upload keystore backup.
- Firebase service-account JSON (FCM).
- `JWT_SECRET`, `CRON_SECRET`, MongoDB connection string, email-provider and storage API keys.
- Domain registrar login (losing the domain breaks login emails and the privacy URL).

## 12. Rough costs

| Item | Cost |
|---|---|
| Google Play developer | USD 25 one-time |
| Apple Developer Program | USD 99 / year |
| Domain | about USD 12–20 / year (`.app`) |
| Backend hosting (Render Starter) | about USD 7 / month |
| MongoDB Atlas | Free (M0) for a soft launch; dedicated tiers cost more |
| Email, storage, Firebase, Sentry, Vercel (website) | Free tiers are enough at launch |
| Ads | Optional, your own budget |

Prices change; check each provider before paying.
