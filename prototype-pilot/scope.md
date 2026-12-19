---
doc: scope
status: approved
---

# DietAI — Personalised Goal-Oriented Diet Planner

A web app where fitness clients enter their body stats and goals and receive a science-backed, AI-personalised diet plan they can track and save.

## The Unique Kernel

A nutrition formula engine and an AI model work as one pipeline: the formula calculates precise calorie and macro targets from the client's stats; the AI writes a fully personalised, readable meal plan that hits those exact targets. Neither alone is enough — the formula grounds the numbers, the AI makes the plan feel personal and actionable.

## Who It's For

A gym-goer or fitness client who knows they need to fix their diet but doesn't know where to start. They might be working with a trainer who's giving them a training programme, but diet guidance is still vague or generic. They want something specific to their body, their goal, and what they actually eat — not a template.

## The Core Loop

They register once, enter their stats (weight, height, age, activity level, food preference, goal, timeframe), and get a detailed personalised diet plan. They save it to their profile. Each week they log their current weight; the app shows how their progress is tracking against the goal. When they want a new plan — after reaching a milestone or changing their goal — they generate a fresh one.

## Inspiration & Identity

Clean, clinical but not cold — something between a fitness app and a health dashboard. Progress feels motivating, not guilt-inducing. Think MyFitnessPal's data clarity with a warmer, more personal tone.

## Why This Matters to the Learner

A tool they'd actually use themselves — and one a trainer could recommend to every client without needing a custom solution. Personal utility plus practical reach.

## What "Working" Looks Like

A client registers, fills in their stats and goal, hits Generate, and receives a detailed day-by-day diet plan — meals named, portions specified, macros shown — that feels written for them, not copied from a template. They save it to their profile. They log their weight the following week and see a progress chart update. That's the "oh, that's real" moment.

## The POC Boundary

- Client registration and login (email + password)
- Body stats form: weight, height, age, activity level, food preference (veg / non-veg / vegan), goal (lose / gain / maintain), timeframe (weeks)
- Formula engine: calculates TDEE, calorie target, and macro split
- AI plan generation: formula output fed to AI model → returns a structured, personalised multi-day diet plan
- Save generated plan to profile; view list of saved plans
- Progress tracking: log current weight over time; line chart showing weight vs. goal trajectory
- Shareable progress card: export a clean image (chart + key numbers + goal progress) to share on social media — Web Share API on mobile, download fallback on desktop

## Later

- Trainer accounts: each client selects a registered trainer; trainer dashboard shows all clients, their plans, and progress
- Meal-level adherence logging (did you eat what the plan said?)
- Push notifications or reminders
- Mobile app

## Explicitly Cut

- **Trainer dashboard (now):** Adds a second user type, role-based access, and a management UI — too much scope for a PoC that needs to prove the diet-generation kernel first.
- **In-app social features:** No leaderboards, no following other users, no community feed — the shareable card exports to external platforms; nothing social lives inside the app.
- **Custom food database or barcode scanning:** Unnecessary to prove the core loop; the AI handles food specifics.
- **Payment or subscription:** Out of scope for a proof of concept.
