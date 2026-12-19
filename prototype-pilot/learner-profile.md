---
doc: learner-profile
---

# Learner Profile

## Initial Idea
A diet recommendation app. User enters body parameters (current weight, height), selects a goal (gain / lose / maintain weight), picks a food preference (veg / non-veg / vegan), and receives an accurate, result-oriented diet plan. Learner mentioned "any other relevant questions needed to prepare an accurate and result-oriented diet" — open to including age, activity level, or similar inputs if they add value.

This is the learner's third project through this curriculum. Previous projects: AirPool (airport cab sharing, fully planned and built) and InvoiceGen (invoice PDF generator, fully built and wrapped up).

## Demonstrated Technical and Agent Experience
Uses Claude Code regularly — prompting it to tackle problems, reading and fixing code across multiple directories. Comfortable in the terminal with an AI coding agent in an active repo. Completed two full plan-first build cycles.

## Planning-Workflow Experience
Familiar. Has completed two full plan-first cycles (scope → PRD → spec → checklist → build). Familiar with plan-first steps; explanations can be shorter and pacing can be concise.

## Desired Learning Outcome
"Deliver quick and accurate solutions" — focused on shipping something that works well and fast. Not targeting a specific tool or technique; the goal is efficient, high-quality output.

## Learning Moments
None yet for this project.

## Interests, Inspirations, and Goals
Practical utility. The idea is personal — a diet app they'd use themselves. No external inspiration stated.

## Vocabulary and Concepts Likely to Need Explanation
- Plan-first steps are now familiar; explanations can be shorter
- May need options explained for how diet logic is generated: rule-based (BMI/TDEE formulas) vs. AI-powered (LLM API call) — this is the main architectural choice for `4-spec`
- Calorie and macro calculation concepts if they come up

## Collaboration and Communication Preferences
Concise pacing preferred (implied by "deliver quick and accurate solutions" and prior experience). Guided, one-at-a-time default still applies unless they request batching.

## Areas Where the Learner Wants Ownership
No explicit boundaries stated.

## Likely Support Needs
- Deciding how diet recommendations are generated: rule-based formulas vs. calling an AI model — this is the key architectural decision and needs options explained before `4-spec`
- What "other relevant questions" to include beyond weight, height, goal, food preference (age, activity level, target weight, allergies, number of meals?)
- Output format: a daily meal plan? weekly? macros breakdown? just a food list?

## Review Format
html — confirmed on previous projects: visual HTML companion with diagrams alongside Markdown.

## Notes and Open Questions
- How are diet recommendations generated? Rule-based (TDEE/BMI formulas + food tables) or AI-powered (call an LLM)? This is the biggest spec decision; `2-scope` should surface it.
- Output format not stated — does the user want a daily meal plan, a weekly plan, macro/calorie targets, or a list of recommended foods?
- Target weight: should the app ask for a goal weight, or just a direction (gain/lose/maintain)?
- Activity level (sedentary, light, moderate, active) is typically needed for accurate TDEE — probably worth including.
- Age and biological sex affect calorie calculations — worth probing in scope.
- Allergy/intolerance field? Could keep scope tight by omitting for PoC.
- Does the output persist (save/download) or is it ephemeral (use and discard)?
