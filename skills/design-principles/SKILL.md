---
name: design-principles
description: Extract 5 durable design and product decision principles from a repository's last 100 commits and pull request reviews so the agent makes trade-offs the same way the author does. Use when onboarding onto a project, establishing durable taste guidelines, or checking whether a new UI or feature choice matches past decisions.
---

# Design Principles

Answers **"which one would you pick?"** A rule answers one question. A durable principle answers the next 100 without asking.

Adapted from Lauren Tan's "3 Skills for 2027" workflow.

## Steps

1. **Read the last 100 commits and PR reviews.** Inspect real `git log --no-merges -n 100`, merged PR descriptions, closed/unmerged PRs, and review comments. Pay special attention to commits that revert, restore, simplify, or correct earlier changes (such as "restore", "again", "keep", "remove", "simplify").
2. **Find every pattern the author keeps saying yes and no to.** Group repeated yes/no decisions into durable trade-off themes rather than one-off bug fixes.
3. **Write 5 durable principles into your project's locked skill file** (`.agents/skills/design-principles/SKILL.md` for Antigravity/Cursor, or `.claude/skills/design-principles/SKILL.md` for Claude Code), citing the real commit hashes and PR numbers that prove each principle.
4. **Ask the user to approve the 5 principles before locking the file.** Never finalize project principles silently.
5. **Run the 5-decision eval before deciding solo.** Test the locked principles against 5 real past PR decisions (withholding the outcome during reasoning) and patch any ambiguity until 5/5 match.

## Rules

- Principles must be durable decision lenses, not one-off linting rules.
- Quote real commits and PRs from the repository history; never invent commit hashes, PR numbers, or rationales.
- Keep the list to 5 concise, high-leverage principles.
- When a new correction happens during future work, update the matching principle and cite the new commit.

## Output template for a project's locked skill

```markdown
---
name: design-principles
description: Locked project design principles derived from real commit and PR history. Check every UI, copy, layout, and feature trade-off against these 5 principles before building.
---

# Project Design Principles (Locked)

1. **<Principle title>.** <One-to-two sentence decision rule.>
   - Evidence: `<commit-sha>` (...), `<commit-sha>` (...)
...
```
