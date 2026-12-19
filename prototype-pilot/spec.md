---
doc: spec
status: approved
---

# DietAI — Technical Spec

## How This Works, In Plain Language

DietAI is a Next.js web app — React for the screens you see, with a small server layer built in. The server layer is the key addition: it's where the AI call happens, so your API key never reaches the browser.

When a user generates a plan, two things happen in sequence. First, a formula runs in the browser — it takes their weight, height, age, sex, and activity level and calculates exactly how many calories and grams of protein, carbs, and fat they need each day. Second, those numbers (plus their food preferences, allergies, and remarks) are sent to the Next.js server, which calls the AI model and gets back a readable, personalised meal plan. The AI is told the exact targets; it can't guess wrong on the numbers.

User accounts, saved plans, and progress entries all live in Firebase — a Google service that handles login (phone OTP) and a database (Firestore) without needing a separate backend server. The app connects to Firebase directly from the browser for reading and writing data.

Charts are drawn with Chart.js. PDF export uses the same jsPDF + html2canvas approach from InvoiceGen. The shareable progress card is an html2canvas screenshot, shared via Web Share API on mobile or downloaded on desktop.

The whole thing deploys to Vercel — one command, free tier, automatic HTTPS, live URL.

## The Core Journey Through the System

1. User opens the app → Next.js serves the Welcome page (static, no data needed).
2. User taps Register → enters phone → browser calls Firebase Auth → Firebase sends OTP SMS → user enters OTP → Firebase confirms → auth token stored in browser → redirect to Dashboard.
3. Dashboard loads → browser queries Firestore for the user's latest plan and most recent progress entry → displays summary cards.
4. User starts diet generation → 3-step form in browser state (no saves until Generate is hit).
5. User hits Generate → browser sends form data to `/api/generate-plan` (Next.js API route) → server runs formula engine → server calls AI model with structured prompt → AI returns plan text → server returns structured plan to browser → Plan Output screen shown.
6. User saves plan → browser writes plan document to Firestore `dietPlans` collection → plan appears in Saved Plans.
7. User downloads PDF → html2canvas captures the plan DOM node → jsPDF wraps it → file saved locally.
8. User visits Progress → browser queries Firestore for all progress entries → Chart.js draws charts.
9. User logs progress → browser writes entry to Firestore `progressEntries` → charts update → BMI auto-calculated client-side → milestone check runs (if ~25% goal reached, banner shown).
10. User shares progress card → html2canvas captures the card component → Web Share API (mobile) or download (desktop).
11. Deploy: `vercel --prod` → Vercel builds Next.js → serves globally with HTTPS.

PRD ref: `prd.md > The Core Journey`

## Stack

| Layer | Choice | Reason |
|---|---|---|
| Framework | Next.js 14 (App Router) | React + server-side API routes in one project; API key stays server-side |
| Language | JavaScript (ES modules) | Consistent with prior projects |
| Auth | Firebase Authentication | Phone OTP, free on Spark plan, no backend server needed |
| Database | Firebase Firestore | Same Firebase project as auth; real-time reads, free tier generous |
| AI call | Next.js API route → any LLM | Server-side proxy; swap provider via env vars |
| Charts | Chart.js + react-chartjs-2 | Well-documented, lightweight, good line/bar support |
| PDF | jsPDF + html2canvas | Same pattern as InvoiceGen; already familiar |
| Image export | html2canvas | Same as InvoiceGen shareable card |
| Styling | Tailwind CSS | Production standard with Next.js; utility classes, no CSS files to manage |
| Deployment | Vercel | One-command deploy, free tier, automatic HTTPS, native Next.js support |

**AI provider configuration** (env vars in `.env.local`, never committed):
```
AI_PROVIDER=anthropic        # or 'openai', 'google'
AI_API_KEY=sk-ant-...
AI_MODEL=claude-sonnet-4-5   # or gpt-4o, gemini-1.5-pro
FIREBASE_API_KEY=...
FIREBASE_PROJECT_ID=...
```

Docs: [Next.js](https://nextjs.org/docs) · [Firebase Auth](https://firebase.google.com/docs/auth) · [Firestore](https://firebase.google.com/docs/firestore) · [Chart.js](https://www.chartjs.org/docs/) · [jsPDF](https://artskydj.github.io/jsPDF/docs/) · [Vercel](https://vercel.com/docs)

## Where It Runs and How Someone Tries It

**Local development:**
```bash
npm install
# Add .env.local with keys (see .env.example)
npm run dev
# Open http://localhost:3000
```

**Demo recording:** Open localhost:3000 → register with phone → generate a plan → save it → log progress → show charts → share card. That's the full proof of concept on screen.

**Deployment (Vercel):**
```bash
vercel --prod
# Add env vars in Vercel dashboard (same as .env.local)
# Add Vercel domain to Firebase Auth > Authorised Domains
```

Submission requires: short demo video + public GitHub repository. Deployed URL is a bonus, not a substitute.

## Look and Feel

Dark background (`#0D0D0F`), strong teal/green accent (`#22C55E` or similar), off-white text. Data-forward — numbers and charts are visually prominent with large type. Cards use a slightly lighter surface (`#1A1A1F`), 1px muted borders. Tailwind's `dark:` classes throughout.

Typography: system sans-serif stack. Stat tiles: large bold numerals, small muted labels below. Charts: clean gridlines, no clutter.

Tone in copy: encouraging, goal-oriented. "You're 2.5 kg closer to your goal." Not "You're behind schedule."

Reference: MyFitnessPal data clarity, warmer palette. Avoid clinical whites and harsh reds for negative trends.

PRD ref: `prd.md > Look and Feel`, `scope.md > Inspiration & Identity`

## Components

### Firebase Client (`lib/firebase.js`)
Initialises the Firebase app with env-var config. Exports `auth` (Firebase Auth instance) and `db` (Firestore instance). Imported by any component or hook that reads/writes data or checks auth state.

### Auth Hook (`hooks/useAuth.js`)
Wraps Firebase Auth's `onAuthStateChanged`. Returns `{ user, loading }` — the current user object or null while loading. Used by every authenticated page to redirect to login if no session exists.

### PhoneInput + OtpInput (`components/auth/`)
Two-step registration/login UI. PhoneInput sends the number to Firebase (`signInWithPhoneNumber`), gets back a `confirmationResult`. OtpInput takes the 6-digit code, calls `confirmationResult.confirm(code)`. On success, Firebase sets the auth session.
PRD ref: `prd.md > Registration and Login`

### BodyStatsForm (`components/generate/BodyStatsForm.jsx`)
Step 1 of diet generation. Fields: weight (kg), height (cm), age, biological sex (Male/Female), activity level. Stores to React state in the parent `generate` page. Validates all fields before enabling Next.
PRD ref: `prd.md > Diet Generation — Step 1: Body Stats`

### GoalForm (`components/generate/GoalForm.jsx`)
Step 2. Fields: goal direction, target period (weeks), target weight (optional). Same pattern — parent state, inline validation.
PRD ref: `prd.md > Diet Generation — Step 2: Goal and Target Period`

### PreferencesForm (`components/generate/PreferencesForm.jsx`)
Step 3. Fields: food type, meals per day, plan duration, allergies (text), remarks (text). Enables the Generate button when required fields are set.
PRD ref: `prd.md > Diet Generation — Step 3: Food Preferences`

### Formula Engine (`lib/formulaEngine.js`)
Pure JS utility. No external library.
- `calculateBMR(weight, height, age, sex)` — Mifflin-St Jeor equation
- `calculateTDEE(bmr, activityLevel)` — BMR × activity multiplier
- `calculateCalorieTarget(tdee, goal)` — −500 for loss, +300 for gain, 0 for maintain
- `calculateMacros(calorieTarget, foodType)` — protein/carbs/fat split in grams
- `calculateBMI(weight, height)` — weight_kg / (height_m²)
Returns a structured object used to build the AI prompt.

### AI API Route (`app/api/generate-plan/route.js`)
Next.js server-side route. Receives POST with formula output + preferences. Builds the AI prompt. Calls the configured AI provider using `AI_PROVIDER` and `AI_API_KEY` env vars. Returns structured plan JSON. The API key never leaves the server.
Provider abstraction: a `switch` on `AI_PROVIDER` selects the correct SDK call. Default: Anthropic Claude.
PRD ref: `prd.md > Plan Generation`

### PlanOutput (`components/plan/PlanOutput.jsx`)
Renders the AI-generated plan. Displays: plan title, goal summary, calorie/macro targets, then each day's meals (name, ingredients, portions, macros). Actions: Save, Download PDF, Edit (back to Step 1 with pre-fill), Discard.
PRD ref: `prd.md > Plan Generation`, `prd.md > Plan Output Actions`

### PDF Generator (`lib/pdfGenerator.js`)
Same pattern as InvoiceGen. `html2canvas` captures the `#plan-printable` DOM node at scale:2. `jsPDF` wraps it into A4. File saved as `dietai-plan-[date].pdf`.
PRD ref: `prd.md > Plan Output Actions`

### ProgressCharts (`components/progress/ProgressCharts.jsx`)
Renders five Chart.js charts from Firestore progress entries:
- Weight line chart + goal trajectory line
- Waist line chart
- BMI line chart (auto-calculated)
- Adherence weekly bar chart
- Energy score line (hidden until ≥1 entry exists)
PRD ref: `prd.md > Progress Tracking`

### LogEntryForm (`components/progress/LogEntryForm.jsx`)
Form for a new progress entry. Fields: weight, waist, adherence (0–7), energy score (optional). BMI shown as a calculated preview. On submit, writes to Firestore `progressEntries`. Triggers milestone check after save.
PRD ref: `prd.md > Progress Tracking`

### ShareCard (`components/progress/ShareCard.jsx`)
A styled card component (hidden off-screen at normal render). Contains: stat summary (current weight, change, BMI, goal), mini weight chart. The Share button calls `html2canvas` on this component, then Web Share API (mobile) or `a.download` (desktop).
PRD ref: `prd.md > Shareable Progress Card`

## Data Model

All data lives in Firebase Firestore. Each document is scoped to a `userId` so users only ever read their own data. Firestore security rules enforce this server-side.

**`users/{userId}`**
```
phone: string
createdAt: timestamp
latestStats: {
  weightKg: number, heightCm: number, age: number,
  sex: "male"|"female", activityLevel: string
}
```
Created on first login. `latestStats` updated when a new plan is generated (pre-fills the form next time).

**`dietPlans/{planId}`**
```
userId: string
createdAt: timestamp
name: string                    // auto: "Plan · Lose · 19 Dec 2026"
goal: "lose"|"gain"|"maintain"
targetWeightKg: number|null
targetPeriodWeeks: number
startWeightKg: number           // snapshot at generation time
foodType: "veg"|"non-veg"|"vegan"|"eggetarian"
mealsPerDay: 2|3
planDuration: "daily"|"weekly"|"monthly"
allergies: string
remarks: string
formulaOutput: { tdee, calorieTarget, macros: {proteinG, carbsG, fatG} }
planContent: string             // AI-generated plan text (Markdown)
```
Persists forever until user deletes. Loaded on demand in Plan Detail view.

**`progressEntries/{entryId}`**
```
userId: string
date: timestamp
weightKg: number
waistCm: number
bmi: number                     // calculated client-side before write
adherenceDays: number           // 0–7
energyScore: number|null        // 1–5, optional
```
All entries loaded for the Progress Dashboard and sorted by date for charting.

**Where data lives between sessions:** Everything in Firestore persists across sessions. Firebase Auth token is kept in browser storage automatically — user stays logged in until they sign out.

## File Structure

```
diet-ai/
├── app/
│   ├── page.jsx                        # Welcome screen
│   ├── layout.jsx                      # Root layout (Tailwind, Firebase provider)
│   ├── (auth)/
│   │   ├── register/page.jsx           # Phone → OTP → account created
│   │   └── login/page.jsx              # Phone → OTP → dashboard
│   ├── (app)/
│   │   ├── dashboard/page.jsx          # Home: latest plan + progress snapshot
│   │   ├── generate/page.jsx           # 3-step form + plan output
│   │   ├── plans/
│   │   │   ├── page.jsx                # Saved plans list
│   │   │   └── [id]/page.jsx           # Plan detail + download
│   │   └── progress/
│   │       ├── page.jsx                # Charts + stat tiles + share
│   │       └── log/page.jsx            # Log progress entry
│   └── api/
│       └── generate-plan/route.js      # Server-side AI proxy
├── components/
│   ├── auth/
│   │   ├── PhoneInput.jsx
│   │   └── OtpInput.jsx
│   ├── generate/
│   │   ├── StepIndicator.jsx
│   │   ├── BodyStatsForm.jsx
│   │   ├── GoalForm.jsx
│   │   └── PreferencesForm.jsx
│   ├── plan/
│   │   ├── PlanOutput.jsx
│   │   └── PlanCard.jsx                # Row in saved plans list
│   ├── progress/
│   │   ├── ProgressCharts.jsx
│   │   ├── StatTiles.jsx
│   │   ├── LogEntryForm.jsx
│   │   └── ShareCard.jsx
│   └── ui/
│       ├── Navbar.jsx
│       └── LoadingSpinner.jsx
├── hooks/
│   ├── useAuth.js                      # Firebase auth state
│   └── useProgress.js                  # Firestore progress entries
├── lib/
│   ├── firebase.js                     # Firebase client init
│   ├── formulaEngine.js                # TDEE + macro calculations
│   ├── aiService.js                    # Client: calls /api/generate-plan
│   └── pdfGenerator.js                 # jsPDF + html2canvas
├── devpost/                            # Planning docs
├── .env.local                          # Keys (not committed)
├── .env.example                        # Template (committed)
├── firestore.rules                     # Firestore security rules
├── next.config.js
├── tailwind.config.js
└── package.json
```

## External Services and Dependencies

### Firebase Authentication (phone OTP)
- Free on Spark plan (no billing required)
- Browser SDK: `firebase/auth` — `signInWithPhoneNumber(auth, phone, recaptchaVerifier)`
- Returns `confirmationResult`; call `.confirm(otp)` to complete login
- Requires: Firebase project, phone auth enabled in console, app domain added to Authorised Domains
- Docs: https://firebase.google.com/docs/auth/web/phone-auth

### Firebase Firestore
- Free tier: 50k reads/day, 20k writes/day — sufficient for a PoC
- Browser SDK: `firebase/firestore` — `addDoc`, `getDocs`, `query`, `where`, `orderBy`
- Security rules in `firestore.rules` — each user reads/writes only their own documents
- Docs: https://firebase.google.com/docs/firestore

### AI Model (server-side, via `/api/generate-plan`)
- **Default: Anthropic Claude** (`claude-sonnet-4-5`) — `@anthropic-ai/sdk`
- **Swap: OpenAI** (`gpt-4o`) — `openai` npm package; change `AI_PROVIDER=openai`
- Prompt structure: system message sets dietitian role + format; user message contains formula output + preferences
- Expected output: structured Markdown plan — one section per day, meals with name/ingredients/portions/macros
- Rate limits / cost: Anthropic pay-per-token; monthly plan generation is the highest-cost call (~2–4k output tokens). Flag this early in build.
- Docs: https://docs.anthropic.com/en/api · https://platform.openai.com/docs

### Vercel (deployment)
- Free Hobby tier — sufficient for a PoC
- `vercel --prod` deploys Next.js automatically
- Env vars set in Vercel dashboard (not in repo)
- Docs: https://vercel.com/docs/deployments/overview

## Important Failure Modes

- **AI call times out or returns malformed output** → show "Plan generation failed — please try again" with a Retry button. Log the raw response to console. Do not show partial output.
- **Firebase phone OTP not delivered** → show "Didn't receive a code?" with a resend link (60-second cooldown). Firebase has built-in rate limiting; surface its error messages in plain English.
- **Monthly plan hits AI token limit** → if the response is truncated (no closing structure), show an error with a suggestion to try "Weekly" instead. Flag this as a risk to test early in the build.
- **html2canvas captures blank** → same fallback as InvoiceGen: show "Export failed — try refreshing" and log to console.

## What Was Simplified and Why

- **No separate backend server** — Firebase handles auth and database directly from the browser. The only server code is the Next.js API route for the AI call. A dedicated backend would add a second service, a second deploy, and a second failure mode without proving anything new.
- **No real-time sync** — Progress entries load on page open, not live. For a single-user app this is indistinguishable from real-time and avoids Firestore listener complexity.
- **Firestore security rules are user-scoped only** — no trainer-role access control. The trainer dashboard is deferred; rules will need expanding when it's added.

## Decisions and Open Issues

**Decisions made:**
- **Next.js over React + Vite** — chosen for production safety (AI key stays server-side) and single-deployment simplicity. Tradeoff: new framework; React components are identical, routing and API routes are new.
- **Firebase over a custom backend** — same project handles auth and database, free tier covers the PoC. Tradeoff: Firestore query flexibility is more limited than SQL; sufficient for this data shape.
- **Biological sex added to Step 1** — required for Mifflin-St Jeor accuracy; meaningful calorie difference between male/female.
- **AI provider abstracted via env vars** — `AI_PROVIDER` + `AI_API_KEY` + `AI_MODEL` in `.env.local`. Swap providers without touching code.
- **PDF for plan download, image for progress card** — consistent with InvoiceGen; PDF is readable anywhere, image is shareable on social media.

**Genuine uncertainty surfaced:**
Next.js App Router is new to this learner. The key unfamiliar concept is the difference between Server Components (run on server, can't use browser APIs or React state) and Client Components (run in browser, need `"use client"` directive). The rule of thumb: forms, charts, and anything interactive = Client Component. The generate page and progress charts will need `"use client"`. The API route is always server-only. Agreed investigation: in the first build slice, build one page with both a server fetch and a client-side chart, verify the boundary works, before building the full app.

**Open issues:**
- Macro split for vegan plans — 30/40/30 baseline; vegan protein sources are less dense so the AI prompt should note to emphasise legumes, tofu, tempeh. Refine during build.
- Firebase phone auth test numbers — Firebase provides test phone numbers (e.g. +91 9999999999 / OTP 123456) for local dev without real SMS. Set these up in Firebase console before the first build slice.
- Monthly plan token cost — test a monthly generation in Slice 2 to measure token usage and latency before the full build commits to it.
