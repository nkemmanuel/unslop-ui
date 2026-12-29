---
name: unslop-ui
description: Find and fix the 30 habits that make an interface look AI-generated - meaningless decoration, wordy or hyped copy, competing buttons and badges, alignment and spacing drift, layout shift, half-clickable cards, stacked dialogs, and jarring loading states. Use when building, reviewing, restyling, or cleaning up any UI, or when the user says a screen looks generic, cluttered, misaligned, or AI-made.
---

# Unslop UI

Thirty practical craft rules inspired by Gokhan's December 2026 "How to unslop your UI" video series (`x.com/gkurttech`) and Una Kravets's original skill structure. All text, checks, and scripts in this repository are original MIT-licensed writing.

Every rule serves one standard: **nothing stays on screen without earning its place.** Generated interfaces fill empty space with tints, pills, helper lines, and invented metrics. Most fixes remove clutter first, then bring everything that remains into strict visual agreement.

## Audit workflow

1. **Inspect rendered views before reading code.** Open every screen across real phone and desktop widths (such as `390px` and `1440px`), in every supported theme, and across awkward states: empty, loading, zero search results, single item, long strings, failed save, and form validation error.
2. **Measure geometry instead of eyeballing.** Read `getBoundingClientRect()` positions on the live page to record left edges, right edges, container widths, and neighbour gaps. Alignment drift shows up immediately in numbers.
3. **Audit the five categories in order.** Delete unnecessary decoration and copy before aligning what stays.
4. **Run a deletion-only second pass.** After the main edits, challenge every remaining label, border, icon, and panel: would a real user miss it if it disappeared? Remove anything that fails that test.
5. **Re-check every width and state.** Confirm nothing useful vanished and that trimming visible text did not break any control's accessible name.
6. **Report cleanly.** List what changed per screen, what was intentionally kept, and what could not be checked.

**User intent always wins.** Keep colors, layouts, art, or copy the user explicitly requested or selected, and flag any trade-off rather than overriding them. Never delete factual content or working functionality merely to look minimal; propose any content removal first.

## 1. Decoration

| # | Slop habit | Fix | Keep when |
| --- | --- | --- | --- |
| 1 | Colored accent bar on the left edge of cards, callouts, or rows | Remove the bar; separate items with spacing or a subtle surface fill | The color is a meaningful category key (such as calendar colors) |
| 2 | Gratuitous gradients, glows, or colored shadows on cards, buttons, or headings | Use flat, calm surfaces and colors | A subtle scroll mask signals overflowing content |
| 3 | Emoji or loose Unicode symbols standing in for UI icons | Use one consistent line-icon set with uniform stroke and size | The emoji is user-authored content |
| 4 | Sparkle or magic-wand icons attached to AI actions | Describe the action in plain words with no novelty icon | Never |
| 5 | Pulsing "live" indicator dots on static or idle items | Reserve pulsing indicators strictly for live, actively updating state | Real live state is being streamed or polled |
| 6 | Multi-color icon tints, tag colors, or subtitles added only for variety | Default to neutral tones; spend color on selected, urgent, or error states | The color itself encodes real data |
| 7 | Bordered boxes nested inside bordered boxes | Group content with whitespace and clear headings; use at most one divider between groups | A dense data table requires grid lines |
| 8 | Generic generated art or placeholder graphics where a real photograph belongs | Show a real photo, or a clean empty slot inviting one | Never fabricate photos of real people, places, or events |

## 2. Words

| # | Slop habit | Fix | Keep when |
| --- | --- | --- | --- |
| 9 | Subtitles, helper lines, or input placeholders that just echo the label | Delete the duplicate text or give a concrete format example | The note prevents a genuine user mistake |
| 10 | Clever slogans used as functional section headings | Name the thing plainly (e.g., Storage, Backups, Bookings) | Deliberate marketing headline, kept concise |
| 11 | Marketing buzzwords (`supercharge`, `elevate`, `seamless`, `effortless`, `cutting-edge`, `unlock`, `leverage`) | State clearly what the feature does and stop | Never |
| 12 | Decorative pill badges or wide-tracked uppercase kickers above headings | Remove them | The label carries real metadata (e.g., date, category, or brand rule) |
| 13 | Generic action labels (`Submit`, `OK`, `Confirm`, `Learn more`) | Use verb + object (`Send booking request`, `Save changes`) | Standard dismiss labels like `Cancel` or `Close` |
| 14 | Decorative em-dashes, trailing ellipses, pilcrows (`¶`), or section signs (`§`) | Use plain punctuation or split into two clear sentences | Numeric ranges (`34–36`), minus signs, or quoted source text |
| 15 | Unverified or invented metrics (`10,000+ happy users`) | Replace with verifiable facts or remove completely | Backed by a real, auditable source |
| 16 | Mixed formatting for dates, currencies, or units across screens | Standardize on one format per value type everywhere | Direct historical quotes |

## 3. Hierarchy

| # | Slop habit | Fix | Keep when |
| --- | --- | --- | --- |
| 17 | Multiple solid primary buttons competing in the same viewport or group | Keep one filled primary button for the main action; demote secondary actions | — |
| 18 | Status badges stamped on every normal row | Badge exceptions only (warnings, errors, pending, overdue); normal needs no tag | Operators actively triage that status all day |
| 19 | Dozens of ad-hoc font sizes across one screen | Consolidate to 3–4 core sizes and distinguish hierarchy with weight and contrast | Keep mobile form inputs at `>= 16px` to prevent iOS auto-zoom |
| 20 | Unrequested greetings, KPI strips, or filter bars pushing core content down | Delete secondary chrome until the primary task leads the screen | Filters are genuinely required to locate records |
| 21 | Inconsistent controls for identical decisions (mix of switches, checkboxes, selects) | Use one consistent control type for the same kind of choice | Options have genuinely different semantics |
| 22 | Unfamiliar placement of paired elements (e.g., total far from checkout button) | Follow proven domain conventions from strong real-world apps | — |

## 4. Alignment

| # | Slop habit | Fix |
| --- | --- | --- |
| 23 | Column edges, inputs, or buttons misaligned by 1–8px | Lock every column to one shared left edge and right edge (`0px` drift measured) |
| 24 | Content container width or side gutters shifting between routes or tabs | Share one container max-width and side-margin rule across all views |
| 25 | Arbitrary spacing gaps between equivalent elements | Adopt a tight spacing scale (`4, 8, 12, 16, 24, 32px`, plus section rhythm) so equal relationships share equal gaps |

Common root causes to check: empty wrapper elements consuming flex/grid `gap`, leftover `min-height` on hidden slots, stacked padding from parent and child containers, and optical 1–3px offsets on text beneath media.

## 5. Behavior

| # | Slop habit | Fix |
| --- | --- | --- |
| 26 | Cards or rows where only a tiny link or thumbnail is clickable | Make the entire card or row trigger the primary destination while keeping inner controls independent |
| 27 | Interactive rows or cards with no pointer feedback, or sticky hover on touchscreens | Provide a subtle full-row hover fill strictly inside `@media (hover: hover)` |
| 28 | Stacked modals (a dialog opening a second dialog) | Perform confirmations inline inside the existing dialog, or use undo / press-and-hold |
| 29 | Layout shift (CLS) when images, buttons, or validation banners load | Reserve explicit dimensions for guaranteed media; collapse optional banners to zero space until needed |
| 30 | Multi-stage loading flicker (spinner -> blocks -> content) or premature empty states | Render one skeleton matching the final layout, and show empty states only after loading completes |

**Scrollbars:** Keep scrollbars quiet and layout-stable (`scrollbar-width: thin; scrollbar-gutter: stable` on root scroll containers, and thin scrollbars on inner scrolling regions).

## Quick code searches

Use these as starting points to verify visually on rendered screens:

| Signal | Search pattern |
| --- | --- |
| Left accent bars | `border-left:`, `border-inline-start`, `border-l-` |
| Gradients & glows | `linear-gradient`, `radial-gradient`, `bg-gradient`, `background-clip: text`, `blur-3xl` |
| Type sprawl | Collect distinct computed `font-size` values per route |
| Tracked uppercase | `text-transform: uppercase`, `letter-spacing: .1em`, `tracking-wide` |
| Character icons | `✓ ✕ × ★ → ✨ •` in markup or strings |
| Vague buttons | `>Submit<`, `>OK<`, `>Confirm<`, `Learn more` |
| Stacked dialogs | Every modal/dialog trigger and whether another dialog can already be open |
| Unguarded hovers | `:hover` rules outside `@media (hover: hover)` |
| Mixed formats | Divergent `toLocaleDateString` options or mixed currency/unit strings |

## Bundled measurement script

Run [`scripts/audit-ui.mjs`](./scripts/audit-ui.mjs) from this skill directory against any running URL to collect measured `getBoundingClientRect()` geometry, spacing values, font-size counts, broken images, CLS, scrollbar settings, unguarded `:hover` rules, and DOM signals across viewports and color schemes:

```bash
node <path-to-plugin>/skills/unslop-ui/scripts/audit-ui.mjs http://localhost:3000 \
  --pages /,/about,/pricing \
  --widths 390,1440 \
  --schemes light,dark \
  --out ./unslop-report.json \
  --shots ./unslop-shots
```

Every item in the JSON output is a prompt for visual judgment, never a blind auto-delete checklist.

## Report format

Always structure your review under these three headings:

- **Fixed:** Screen or route, what failed (with measured values), and what it is now.
- **Left alone:** Deliberate choices kept on purpose (user decision, brand rule, or real meaning).
- **Not checked:** Physical devices, authenticated states, or edge flows you could not reach.
