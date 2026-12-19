---
doc: prd
status: approved
---

# DietAI — Product Requirements

A web app where fitness clients register with their phone, enter body stats and goals, and receive a science-grounded, AI-personalised diet plan they can track, save, download, and share.
Source: `scope.md > The Unique Kernel`, `scope.md > Who It's For`

---

## The Core Journey

1. User opens the app and sees a welcome screen with Register and Login options.
2. New user registers with their phone number — enters number, receives OTP, enters OTP, account created.
3. Returning user logs in the same way (phone + OTP).
4. After login, the dashboard shows: a prompt to generate a first plan (new user), or a summary of their latest active plan + progress snapshot (returning user).
5. User starts diet generation — a 3-step form:
   - **Step 1 — Body Stats:** weight, height, age, activity level.
   - **Step 2 — Goal:** goal direction (lose / gain / maintain), target period (weeks), target weight (optional).
   - **Step 3 — Preferences:** food type, meals per day, plan duration, allergies, remarks.
6. User hits **Generate Diet** — the formula engine calculates TDEE and macro targets; the AI writes a personalised plan to those targets.
7. The generated plan is displayed. User can: Save it, Download it (PDF), go back to edit any step and Re-generate, or discard.
8. Saved plans appear in the user's profile as a list; each can be opened, downloaded, or deleted.
9. User visits the Progress page to log new stats. The app charts their progress over time.
10. When weight logs show ~25% progress toward the goal, the app surfaces a prompt: "Your body has changed — want to re-generate your diet plan with your updated stats?" User can accept or dismiss.
11. From the Progress page, user can export a shareable progress card (image) to social media or save to device.

---

## Screens and Layout

| Screen | Purpose |
|---|---|
| **Welcome** | App logo, tagline, Register / Login buttons |
| **Register** | Phone number input → Send OTP → OTP entry → account created |
| **Login** | Phone number → OTP → dashboard |
| **Dashboard** | Latest plan summary card + progress snapshot; action buttons: Generate New Plan, Log Progress, View Saved Plans |
| **Diet Generation — Step 1** | Body stats form |
| **Diet Generation — Step 2** | Goal and target period form |
| **Diet Generation — Step 3** | Food preferences, meal count, plan duration, allergies, remarks |
| **Plan Output** | Generated diet plan; Save / Download / Edit / Re-generate actions |
| **Saved Plans** | List of saved plans — name, date, goal direction, plan duration |
| **Plan Detail** | Full plan view for a saved plan; Download option |
| **Progress Dashboard** | Charts + stat tiles; Log Progress button; Share Card button |
| **Log Progress Entry** | Weight, waist, adherence (days followed), energy score (optional) |

Navigation: top nav bar on all authenticated screens — Dashboard, Plans, Progress, Profile (logout).

---

## Look and Feel

Clean and clinical but not cold — the energy of a health dashboard, not a sterile form.
Reference: MyFitnessPal's data clarity with a warmer, more personal tone.
- **Colour:** Dark background with a strong accent (teal or green family); data visualisations use a consistent palette — progress charts should feel motivating, not alarming.
- **Typography:** Readable, modern sans-serif; numbers and stats should be visually prominent.
- **Tone:** Encouraging, never guilt-inducing. Progress milestones are celebrated.
Source: `scope.md > Inspiration & Identity`

---

## Features and Behavior

### Registration and Login

- Phone number OTP is the only auth method — no email, no password.
- OTP is 6 digits, valid for 5 minutes.
- After OTP confirmation, the user is logged in and lands on the Dashboard.
- Returning users use the same phone + OTP flow to log back in.
- **Acceptance criteria:**
  - [ ] User enters phone, receives OTP, enters OTP, reaches Dashboard.
  - [ ] Invalid OTP shows an inline error; user can request a new one.
  - [ ] Expired OTP (>5 min) shows an expiry message and re-send option.

### Diet Generation — Step 1: Body Stats

Fields: current weight (kg), height (cm), age (years), activity level.
Activity level options: Sedentary (little/no exercise), Lightly active (1–3 days/week), Moderately active (3–5 days/week), Very active (6–7 days/week).
- All fields required. Inline validation — no form submission with blank or out-of-range values.
- **Acceptance criteria:**
  - [ ] All four fields accept valid input and pass to Step 2.
  - [ ] Submitting empty or invalid values (e.g. weight = 0) shows field-level error messages.

### Diet Generation — Step 2: Goal and Target Period

Fields: goal direction (Lose weight / Gain weight / Maintain weight), target period (weeks — numeric input), target weight (kg — optional).
- Goal direction is required. Target period is required (minimum 1 week).
- **Acceptance criteria:**
  - [ ] All required fields filled → Step 3 enabled.
  - [ ] Target period below 1 week shows an error.

### Diet Generation — Step 3: Food Preferences

Fields:
- **Food type** (required): Vegetarian / Non-vegetarian / Vegan / Eggetarian
- **Meals per day** (required): 2 or 3
- **Plan duration** (required): Daily / Weekly / Monthly
- **Allergies** (optional): free-text field — "e.g. nuts, dairy, gluten"
- **Remarks** (optional): free-text — any additional context for the AI ("I prefer Indian meals", "no spicy food")

- **Acceptance criteria:**
  - [ ] Required fields must be selected before Generate is enabled.
  - [ ] Allergy and remarks fields accept free text and are passed to the AI prompt.

### Plan Generation

- On hitting **Generate Diet**, the formula engine runs first:
  - Calculates TDEE from weight, height, age, and activity level using the Mifflin-St Jeor equation.
  - Applies goal-based adjustment: −500 kcal/day for loss, +300 kcal/day for gain, ±0 for maintenance.
  - Splits into macros: protein (30%), carbs (40%), fat (30%) — adjusted for food type.
- Formula output (calorie target, macro split, meals per day, plan duration, food type, allergies, remarks) is sent to the AI model.
- AI returns a structured, named meal plan for the chosen duration — each day lists meal names, main ingredients, and rough portion size; calorie and macro counts per meal.
- A loading state is shown while generating ("Building your plan…").
- **Acceptance criteria:**
  - [ ] Plan output shows the correct number of meals per day for the chosen duration.
  - [ ] Each meal shows a name, key ingredients, portion, and calorie/macro breakdown.
  - [ ] Plan reflects food type (no meat in vegetarian/vegan plans, eggs allowed in eggetarian).
  - [ ] Allergies and remarks are visibly respected in the output.
  - [ ] If generation fails, an error message appears with a Retry option.

### Plan Output Actions

After generation, the user can:
- **Save** — stores the plan to their profile with the generation date and goal direction as metadata.
- **Download (PDF)** — exports the full plan as a formatted PDF.
- **Edit and Re-generate** — navigates back to Step 1 (all previous inputs pre-filled); on re-generation, the old unsaved plan is replaced.
- **Discard** — returns to Dashboard without saving.

- **Acceptance criteria:**
  - [ ] Saved plan appears in Saved Plans list immediately.
  - [ ] Downloaded PDF is not blank; contains plan title, date, goal, and all meal entries.
  - [ ] Editing pre-fills all three steps with previous values.

### Saved Plans

- List view: each row shows plan name (auto-generated: "Plan · [goal] · [date]"), plan duration, date created.
- Tapping a plan opens the full Plan Detail view.
- Plan Detail has a Download (PDF) option.
- Plans can be deleted from the list (with a confirmation prompt).
- **Acceptance criteria:**
  - [ ] All saved plans appear in the list in reverse-chronological order.
  - [ ] Deleting a plan removes it from the list after confirmation.

### Progress Tracking

User logs progress entries. Each entry captures:
- **Weight** (kg) — required
- **Waist circumference** (cm) — required
- **BMI** — auto-calculated from weight entry + stored height; displayed, not entered
- **Adherence** (days followed this week, 0–7) — required
- **Energy score** (1–5 self-rating) — optional

Progress entries are timestamped. The Progress Dashboard shows:
- **Weight chart** — line chart of logged weight over time, with a goal line showing the target trajectory from start weight to target weight by target date.
- **Waist chart** — line chart of waist measurements over time.
- **BMI chart** — line chart of auto-calculated BMI over time.
- **Adherence chart** — weekly bar chart showing days-followed per week.
- **Energy score chart** — line chart (shown only if at least one energy score has been entered).
- **Stat tiles** at the top: current weight, starting weight, weight lost/gained so far, days until target date.

**Milestone re-generation prompt:** When cumulative weight change reaches ~25% of the goal (e.g. lost 2.5 of 10kg target), show a banner: *"You've made great progress! Your calorie needs have changed — want to update your diet plan?"* Tapping it pre-fills the generation form with updated weight; other fields stay the same.

- **Acceptance criteria:**
  - [ ] Logging a weight entry updates all charts immediately.
  - [ ] Goal line on weight chart connects start weight to target weight across the target timeframe.
  - [ ] BMI is calculated correctly (weight in kg / height in m²) and updates with each weight entry.
  - [ ] Milestone prompt appears when ~25% of goal weight delta is achieved.
  - [ ] Energy score chart is hidden until at least one score is entered.

### Shareable Progress Card

From the Progress Dashboard, a **Share Progress** button generates an export card:
- Shows: current weight, starting weight, change so far, BMI, goal, days into the plan.
- Includes a mini version of the weight chart.
- Branded with the app name.
- On mobile: Web Share API (share directly to any app). On desktop: downloads as an image file.

- **Acceptance criteria:**
  - [ ] Card contains correct numbers matching the Progress Dashboard.
  - [ ] Image downloads/shares successfully.
  - [ ] On desktop, download produces a non-blank image file.

---

## States and Boundaries

- **New user (first login):** Dashboard shows a "Generate your first diet plan" call-to-action; Progress page shows an empty state with a prompt to log first stats.
- **No saved plans:** Saved Plans shows an empty state — "No plans saved yet. Generate your first plan."
- **Generation loading:** Spinner/progress indicator shown; Generate button disabled to prevent double-submit.
- **Generation failure:** Inline error with a Retry button; no partial plan shown.
- **OTP expired:** Clear message, re-send option available.
- **Invalid form input:** Field-level error messages on the offending field; form does not advance.
- **Progress with no entries:** All charts show empty states with a prompt to log first entry.
- **Milestone prompt dismissed:** Does not reappear until the next milestone threshold (50%, 75%).

---

## Product Decisions

- **Phone OTP only** — no email/password. Simpler registration, no forgotten-password flow needed for a PoC.
- **Formula + AI pipeline** — formula grounds the numbers; AI personalises the plan. Neither alone is sufficient for accuracy + readability.
- **PDF download only** — more professional and readable than image for a full diet plan; image format reserved for the shareable progress card.
- **Plan duration choice (daily/weekly/monthly)** — user picks what they need; the AI generates accordingly.
- **Meals per day: 2 or 3** — keeps the form simple; covers the most common real-world patterns.
- **Eggetarian added** — a common dietary category in South Asian markets; relevant to the target user base.
- **AI model — flexible/configurable** — the app abstracts AI calls behind a service layer; any model (Claude, OpenAI GPT, Gemini, etc.) can be swapped in by changing the API key and endpoint in configuration. No hard dependency on one provider.
- **OTP provider — Firebase Authentication** — free tier (10k verifications/month), works directly in the browser without a backend server, easy to set up in a React app. Phone OTP via Firebase is the standard choice for this stack.
- **Milestone re-generation at 25% intervals** — scientifically grounded (calorie needs shift with weight); prompt, not forced.
- **Energy score optional** — reduces mandatory data-entry friction; still charted when provided.
- **BMI auto-calculated** — no extra user input; derived from stored height + each weight entry.

---

## What We're Building

- Phone OTP registration and login
- 3-step diet generation form (body stats / goal / preferences)
- Formula engine (TDEE + macro calculation)
- AI plan generation (formula output → AI → structured meal plan)
- Plan output view with Save, Download (PDF), Edit/Re-generate, Discard
- Saved Plans list and Plan Detail view
- Progress logging (weight, waist, adherence, optional energy score)
- Progress Dashboard (weight/waist/BMI/adherence/energy charts + stat tiles)
- Milestone re-generation prompt at 25% / 50% / 75% goal progress
- Shareable progress card (image export)

---

## Deferred From the POC

- **Trainer accounts and client dashboard** — requires a second user type, role-based access, and a management UI. Builds on the client foundation established here.
- **Meal-level adherence logging** — logging individual meals vs. the plan. Adds significant complexity; weekly adherence score covers the PoC need.
- **Push notifications / reminders** — log-your-progress reminders. Useful but not needed to prove the core idea.

---

## Possible Later Enhancements

- Trainer selects and monitors clients; clients choose a trainer.
- Weekly plan auto-progression (plan updates automatically at each week boundary).
- Body fat % estimation using the US Navy formula (waist, neck, height).
- Progress photo logging.
- Mobile app (React Native or PWA).

---

## Non-Goals

- **In-app social features** — no leaderboards, community feed, or following other users. The shareable card posts to external platforms; nothing social lives inside the app.
- **Custom food database or barcode scanning** — the AI handles food specifics; a food database is not needed for the PoC.
- **Payment or subscription** — out of scope entirely.
- **Email/password auth** — phone OTP only.

---

## Open Questions

- **Macro split for different food types** — the 30/40/30 split is a starting point; vegan plans may need adjusted protein targets. Can be refined during build. *(Does not block spec.)*
