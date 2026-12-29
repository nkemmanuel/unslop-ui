---
name: project-goals
description: Define one measurable North Star metric and one hard target per subsystem with exact runnable check commands and today's recorded baseline. Use when setting quality bars, replacing vague requests like "make it faster or cleaner", or verifying that a change actually moved a real number before shipping.
---

# Project Goals

Answers **"is this good enough?"** Instead of vague asks like "faster" or "cleaner", every subsystem gets one hard number and one runnable command so the agent builds, measures, and loops until green.

Adapted from Lauren Tan's "3 Skills for 2027" workflow.

## Steps

1. **Map the overall project and every core subsystem.** Identify each independent app, package, API, build pipeline, or quality check layer.
2. **Propose one measurable number for the whole project (North Star) and one for each subsystem.** Every metric must be numeric or strictly binary (for example: `0 hard failures`, `CLS <= 0.05`, `85/85 tests pass`, `sign-up < 60s`).
3. **Write the exact command to measure each metric and run today's baseline.** Record actual observed baseline numbers with the date measured.
4. **Ask the user to approve the North Star and subsystem targets.**
5. **Save targets, baseline, and exact runnable commands to the project's locked skill file** (`.agents/skills/project-goals/SKILL.md` for Antigravity/Cursor, or `.claude/skills/project-goals/SKILL.md` for Claude Code).

## Rules

- Never accept vague goals like "faster", "cleaner", "more polished", or "better UX".
- Every target needs a real number and a runnable check command.
- Re-run the baseline command after every change; ship only when numbers move toward target (or stay green without regression).
- Never invent or estimate baseline numbers—run the check or mark the cell explicitly as unmeasured until run.

## Output template for a project's locked skill

```markdown
---
name: project-goals
description: Locked North Star and subsystem metrics with runnable baseline checks. Run before and after changes to prove measurable progress.
---

# Project Goals (Locked)

| Scope | Metric | Runnable Check | Baseline (YYYY-MM-DD) | Target |
| --- | --- | --- | --- | --- |
| **North Star** | ... | `...` | ... | ... |
| **Subsystem 1** | ... | `...` | ... | ... |
```
