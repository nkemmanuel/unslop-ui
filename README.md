# Unslop UI Plugin

A general-purpose UI design quality plugin for Antigravity, Claude Code, and Cursor. It provides original MIT-licensed 30-rule anti-slop guidance inspired by Gokhan's December 2026 "How to unslop your UI" video series (`x.com/gkurttech`) and Una Kravets's [`unslop-ui` skill](https://gist.github.com/una/0d38779ee4957903d0f20098c2126cd2), together with lightweight always-on design guardrails, durable `/design-principles`, `/project-goals`, and `/empirical-research` skills, a portable Playwright DOM and geometry measurement script, and a dedicated UI review agent.

One principle sits behind all 30 rules: **everything on the screen has to earn its place.** What the user chose always wins.

## What is included

| Component | Path | Purpose |
| --- | --- | --- |
| Skill: `unslop-ui` | `skills/unslop-ui/SKILL.md` | Full 30-rule audit methodology across Decoration, Words, Hierarchy, Alignment, and Behavior, plus quick searches and report format. Invoked automatically or via `/unslop-ui`. |
| Skill: `design-principles` | `skills/design-principles/SKILL.md` | Extract 5 durable decision principles from any repo's last 100 commits and PR reviews, approve before locking, and eval against 5 past PRs. |
| Skill: `project-goals` | `skills/project-goals/SKILL.md` | Define one North Star metric and one hard number per subsystem with exact runnable checks and baseline tracking. |
| Skill: `empirical-research` | `skills/empirical-research/SKILL.md` | 3-gate evidence check against `/design-principles`, `/project-goals`, and a minimal spike before shipping, with a 5-hidden-decision autonomy eval. |
| Audit script | `skills/unslop-ui/scripts/audit-ui.mjs` | Portable Playwright DOM and `getBoundingClientRect` measurement tool for any web URL across mobile and desktop widths and light/dark themes. |
| Guardrails rule | `rules/AGENTS.md` and `.cursor/rules/unslop-ui.mdc` | Concise anti-slop guardrails that keep generated UIs clean without bloating context. |
| Review agent | `agents/ui-unslop-reviewer.md` | Dedicated UI audit agent that measures rendered pages and returns a structured `Fixed` / `Left alone` / `Not checked` report. |

## Install

### Antigravity CLI

```bash
agy plugin install https://github.com/nkemmanuel/unslop-ui
```

### Antigravity App or IDE (local/global folder)

Clone the repository into your global plugins folder to use it across all workspaces:

```bash
git clone https://github.com/nkemmanuel/unslop-ui.git ~/.gemini/config/plugins/unslop-ui
```

Or copy it into `.agents/plugins/unslop-ui` inside any single repository.

### Claude Code

Add or install the repository as a Claude Code plugin (`.claude-plugin/plugin.json` is included at the repository root).

### Cursor

Install the plugin via `.cursor-plugin/plugin.json`, or copy `.cursor/rules/unslop-ui.mdc` into your workspace's `.cursor/rules/` folder.

## Running the measurement script directly

```bash
node skills/unslop-ui/scripts/audit-ui.mjs http://localhost:3000 \
  --pages /,/about,/pricing \
  --widths 390,1440 \
  --schemes light,dark \
  --out ./unslop-report.json \
  --shots ./unslop-shots
```

Requires Node.js 20+ and `playwright` or `playwright-core` (with system Chrome/Chromium, or `CHROME_PATH` / `PLAYWRIGHT_PATH` set).

## Credits

- Original 30-rule framework: Gokhan (`x.com/gkurttech`, December 2026)
- `unslop-ui` skill authoring: Una Kravets (`https://gist.github.com/una/0d38779ee4957903d0f20098c2126cd2`)
- Plugin packaging, guardrails, review agent, and portable audit script: N.K. Emmanuel
