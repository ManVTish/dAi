---
doc: checklist
status: approved
---

# Build Checklist

Build mode: fast

## Slices

- [x] **1. App scaffolded, Firebase connected, phone OTP registration and login working**
  Becomes usable: A running Next.js app where you can register with your phone number, receive an OTP, confirm it, and land on a dashboard. Login works for returning users. The foundation every later slice builds on.
  Why now: Firebase phone auth is the highest-risk external service — it needs a real project, real credentials, and test phone number setup. Proving it works in Slice 1 means no later slice is blocked by an auth mystery. Next.js App Router routing is also new; establishing the scaffold and route structure early means later slices only add to a known working shape.
  PRD ref: `prd.md > Registration and Login`, `prd.md > The Core Journey` (steps 1–3)
  Spec ref: `spec.md > Stack`, `spec.md > Where It Runs and How Someone Tries It`, `spec.md > Components` (Firebase Client, Auth Hook, PhoneInput + OtpInput), `spec.md > External Services and Dependencies` (Firebase Authentication), `spec.md > File Structure`
  Build: Scaffold Next.js 14 app with App Router (`npx create-next-app@latest diet-ai --app --tailwind --eslint --src-dir no --import-alias "@/*"`). Install Firebase (`npm i firebase`). Create `lib/firebase.js` with Firebase client init from env vars. Create `.env.local` and `.env.example` (AI_PROVIDER, AI_API_KEY, AI_MODEL, FIREBASE_API_KEY, FIREBASE_AUTH_DOMAIN, FIREBASE_PROJECT_ID). Build `app/page.jsx` — Welcome screen with Register and Login buttons. Build `app/(auth)/register/page.jsx` — PhoneInput → reCAPTCHA verifier → OTP sent → OtpInput → `confirmationResult.confirm()` → redirect to dashboard. Build `app/(auth)/login/page.jsx` — same flow. Build `hooks/useAuth.js` wrapping `onAuthStateChanged`. Build `app/(app)/dashboard/page.jsx` — protected page showing "Welcome, [phone]" and placeholder cards. Build `components/ui/Navbar.jsx`. Add Firestore (`npm i firebase` already covers this) — no reads/writes yet. Set up Firebase test phone numbers in Firebase console (+91 9999999999 / OTP 123456) for local dev without real SMS.
  Verify (mechanical): `npm run dev` — no compile errors. Navigate to localhost:3000 — Welcome screen loads. Click Register — enter test phone number — OTP input appears — enter 123456 — Dashboard loads with the user's phone visible. Reload — still on Dashboard (session persists). Click logout (or clear session) — redirected to Welcome.
  Learner check: Register with the test phone number, log in, reload the page. Does the app keep you logged in?
  Commit: `Scaffold Next.js app with Firebase phone OTP auth`

- [x] **2. 3-step form + formula engine + AI plan generation — the unique kernel**
  Becomes usable: Fill in your body stats, goal, and food preferences across three steps, hit Generate, and receive a detailed personalised diet plan. This is the heart of the app.
  Why now: The unique kernel — formula precision feeding AI personalisation — must be proven early. This slice also validates the AI API route (server-side, key safe), which is the second major risk. Everything else (saving, tracking) is built on top of a working plan.
  PRD ref: `prd.md > Diet Generation — Step 1`, `prd.md > Diet Generation — Step 2`, `prd.md > Diet Generation — Step 3`, `prd.md > Plan Generation`
  Spec ref: `spec.md > Components` (BodyStatsForm, GoalForm, PreferencesForm, Formula Engine, AI API Route, PlanOutput), `spec.md > External Services and Dependencies` (AI Model section)
  Build: Build `app/(app)/generate/page.jsx` — 3-step wizard with `StepIndicator`. Build `components/generate/BodyStatsForm.jsx` (weight, height, age, sex, activity level). Build `components/generate/GoalForm.jsx` (goal direction, target period, target weight optional). Build `components/generate/PreferencesForm.jsx` (food type, meals/day, plan duration, allergies, remarks). Build `lib/formulaEngine.js` with `calculateBMR`, `calculateTDEE`, `calculateCalorieTarget`, `calculateMacros`, `calculateBMI`. Build `app/api/generate-plan/route.js` — POST handler: receives formula output + preferences, builds AI prompt (system: dietitian persona + format; user: exact calorie/macro targets + preferences), calls AI provider from env vars, returns structured plan. Build `lib/aiService.js` — client function that calls `/api/generate-plan`. Build `components/plan/PlanOutput.jsx` — renders plan title, calorie/macro summary, and day-by-day meals (name, ingredients, portions, macros per meal). Wire Generate button: run formula engine → call aiService → show PlanOutput (or error with Retry). Loading state shown during generation.
  Verify (mechanical): Fill all three steps with valid data (e.g. 75kg male, 175cm, 25y, moderately active, lose weight, 12 weeks, non-veg, 3 meals/day, weekly). Hit Generate. Confirm: (a) loading state appears, (b) plan renders with correct number of meals per day, (c) plan respects food type, (d) calorie target visible and matches formula output. Test: submit with empty required fields — form does not advance.
  Learner check: Fill in your own stats and generate a plan. Does it feel personalised to you — the right foods, the right portions for your goal?
  Commit: `Add 3-step diet generation with formula engine and AI plan`

- [x] **3. Save plan, saved plans list, plan detail, PDF download**
  Becomes usable: Save a generated plan to your profile, see your list of saved plans, open any saved plan, and download it as a PDF.
  Why now: Persistence and the PDF are independent of progress tracking and both come naturally after the kernel is proven. This completes the generate-and-save loop before adding the tracking layer.
  PRD ref: `prd.md > Plan Output Actions`, `prd.md > Saved Plans`
  Spec ref: `spec.md > Components` (PlanOutput save action, PlanCard, PDF Generator), `spec.md > Data Model` (dietPlans collection), `spec.md > External Services and Dependencies` (Firestore)
  Build: Wire Save button in PlanOutput — write `dietPlans/{planId}` document to Firestore with all plan metadata and AI content. Build `app/(app)/plans/page.jsx` — query `dietPlans` where userId matches, render list as `PlanCard` rows (name, goal direction, duration, date). Build `app/(app)/plans/[id]/page.jsx` — load full plan from Firestore, render same PlanOutput layout, Download PDF button. Build `lib/pdfGenerator.js` — html2canvas captures `#plan-printable` div at scale:2, jsPDF wraps into A4, saves as `dietai-plan-[date].pdf`. Wire Edit/Re-generate in PlanOutput (pre-fill generate form with stored inputs). Wire Discard (return to dashboard without saving).
  Verify (mechanical): Generate a plan, save it, navigate to Saved Plans — plan appears in list. Open it — full plan renders. Hit Download — PDF opens/saves, is not blank, contains plan title and at least one meal entry. Edit and re-generate — form pre-fills with previous values. Discard — returns to dashboard, plan not in list.
  Learner check: Save a plan, open Saved Plans, download the PDF. Does the PDF match what you saw on screen?
  Commit: `Add save plan, saved plans list, and PDF download`

- [x] **4. Progress logging, charts, stat tiles, milestone prompt**
  Becomes usable: Log your weight, waist, adherence, and optional energy score. See all your progress charted over time — weight vs. goal line, waist, BMI, adherence, and energy. Get a prompt to re-generate your plan when you've hit 25% of your goal.
  Why now: Progress tracking is the second major value of the app — after the diet plan itself. All charts, logging, and the milestone logic are grouped here because they all read from the same `progressEntries` collection.
  PRD ref: `prd.md > Progress Tracking`, `prd.md > States and Boundaries`
  Spec ref: `spec.md > Components` (ProgressCharts, LogEntryForm, StatTiles), `spec.md > Data Model` (progressEntries collection)
  Build: Build `app/(app)/progress/page.jsx` — loads all `progressEntries` for the user, renders StatTiles (current weight, starting weight, change so far, days until target) and ProgressCharts. Build `components/progress/StatTiles.jsx`. Build `components/progress/ProgressCharts.jsx` — 5 Chart.js charts: weight line + goal trajectory, waist line, BMI line (auto-calculated), adherence weekly bar, energy score line (hidden until ≥1 score entry). Install `chart.js` and `react-chartjs-2`. Build `app/(app)/progress/log/page.jsx` with `LogEntryForm` — weight, waist, adherence (0–7), energy score (optional), BMI preview. On submit: calculate BMI, write entry to Firestore, run milestone check (if cumulative weight change ≥ 25% of goal delta, show banner prompting plan re-generation). Build `hooks/useProgress.js` to load entries from Firestore.
  Verify (mechanical): Log two entries (e.g. 75kg then 73kg, goal to reach 65kg). Progress page shows both on weight chart. BMI recalculates correctly on each entry. Adherence bar shows correct days for each week. Energy score chart hidden on first entry with no score; visible after adding one. To test milestone: log entry that represents 25%+ progress — banner appears.
  Learner check: Log your starting stats, then a second entry showing some change. Do the charts make your progress clear at a glance?
  Commit: `Add progress logging, charts, and milestone re-generation prompt`

- [x] **5. Shareable progress card**
  Becomes usable: From the Progress page, tap Share to export a branded card showing your progress stats and mini chart — shared directly on mobile via Web Share API, or downloaded as an image on desktop.
  Why now: Final feature, builds on the working progress charts from Slice 4. html2canvas and Web Share follow the same pattern as InvoiceGen.
  PRD ref: `prd.md > Shareable Progress Card`
  Spec ref: `spec.md > Components` (ShareCard)
  Build: Build `components/progress/ShareCard.jsx` — a styled card rendered off-screen (position: absolute, left: -9999px): current weight, starting weight, change, BMI, goal direction, days into plan, mini weight chart (canvas). Wire Share Progress button in Progress page: `html2canvas` captures `#share-card` → produces image blob → `navigator.share({ files: [blob] })` on mobile, `a.download` on desktop. Show "Sharing not supported — image downloaded instead" fallback message on desktop.
  Verify (mechanical): On desktop, click Share Progress — image file downloads, is not blank, contains weight stat and app name. Confirm fallback message appears on desktop Chrome/Firefox (Web Share API unavailable). Check card numbers match the Progress Dashboard.
  Learner check: Hit Share Progress. Does the card look like something you'd post?
  Commit: `Add shareable progress card with Web Share and download fallback`

## Hands-on Checkpoints

- [x] Early usable behavior explored — after Slice 2 (diet plan generated for the first time)
- [ ] Final kick-the-tires exploration and feedback completed

## Final Review

- [ ] Final review complete — feedback resolved and learner confirms ready to ship

## Code Tour and App Map

- [ ] Learning activity complete — guided route, focused alternative, prior practice connected, or brief recap
- [ ] Optional edit and transfer reflection addressed — offered/declined/already covered/not applicable as appropriate
- [ ] `devpost/app-map.html` generated from finished code, checked, and shown, including a project-grounded practice to reuse

Activity and evidence:
Route and stops:
Edit outcome:
Reflection:
Activity mode:

## Revisions

- Merged register and login into one page — Firebase phone auth creates or logs in automatically; two separate flows were redundant and confusing. Welcome page now has a single Get Started button.
- Added E.164 phone number normalisation — Firebase requires `+[country][number]` with no spaces; auto-strips spaces/dashes and prepends +91 if no country code is supplied. Added a resend cooldown and improved error messages for invalid-phone-number and too-many-requests.
