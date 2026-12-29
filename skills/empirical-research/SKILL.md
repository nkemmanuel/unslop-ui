---
name: empirical-research
description: Vet any new UI, design, or feature idea with a 3-gate evidence check against /design-principles, /project-goals, and a minimal measurable spike before shipping. Use before adding features, changing layouts, introducing dark mode or components, or evaluating whether a change is worth building.
---

# Empirical Research

Answers **"should we even build this?"** Every new idea is checked against `/design-principles`, `/project-goals`, and a real spike before shipping.

Adapted from Lauren Tan's "3 Skills for 2027" workflow.

## 3-Gate Check

Run these three gates in order for every non-trivial request or idea:

1. **Gate 1 — Fits `/design-principles`?**
   - Check the proposal against all 5 locked project principles.
   - Record **Pass** or **Conflict** with the exact principle number and cited precedent.
2. **Gate 2 — Moves `/project-goals`?**
   - Identify which North Star or subsystem metric this change will move.
   - Record **Moves metric** (naming the exact check command) or **No lift**.
3. **Gate 3 — Minimal spike measured.**
   - Build the smallest possible test, DOM measurement, or data check (`audit-ui.mjs`, unit test, benchmark, or single-screen micro-prototype) to gather real numbers before committing to a full build.
   - Return a clear **Yes with proof** (principles + numbers), or **No with the exact reason**.
4. **Close the loop.**
   - Write every confirmed lesson, exception, or new target back into the project's locked `/design-principles` and `/project-goals` files (in `.agents/skills/`, `.claude/skills/`, or `.cursor/skills/`).

## Rules

- Never build or reject from opinion alone. Cite principles, metrics, or measured spike results.
- Stay in the loop with the user early: ask when a proposal conflicts with a principle or moves no metric, and update the skill files from every correction.

## Autonomy eval (exit the loop)

Before making autonomous yes/no calls without asking first:
1. Hide 5 real past decisions (from git history / PRs) from a fresh review pass.
2. Run the 3-gate check on each hidden decision using only `/design-principles` and `/project-goals`.
3. Compare the predicted verdict against the user's real historical choice.
4. Patch `/design-principles` or `/project-goals` on any miss until **5 / 5** match.
