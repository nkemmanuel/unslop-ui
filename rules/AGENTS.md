# Unslop UI Guardrails

Everything on the screen has to earn its place. What the user explicitly chose wins; if a user choice conflicts with a guideline below, keep their choice and mention the trade-off rather than overriding it. Never remove real information or a working feature just to look cleaner.

## Before writing or editing UI

- Check rendered screens at real widths (phone and desktop) and real states (empty, loading, error, one item, long text) before making sweeping CSS guesses.
- Measure alignment with `getBoundingClientRect` instead of eyeballing. Delete unnecessary elements before aligning what remains.

## Core rules

- **Decoration:** No colored left stripes on rows or cards unless the color is a real key. Prefer flat surfaces over decorative gradients, glows, or colored shadows. Use one consistent line-icon set rather than emoji or Unicode icon characters. Never put sparkle icons on AI actions. Show pulsing dots only for real live state. Keep colors neutral by default; reserve color for selected, urgent, or error states. Separate groups with space and headings rather than nested bordered boxes. Never invent stand-in illustrations where a real photo belongs.
- **Words:** Delete helper text or placeholders that repeat the label. Name headings plainly and drop hype words (supercharge, elevate, seamless, effortless, cutting-edge, unlock, leverage). Remove decorative pills or tracked uppercase kickers above headings. Label buttons with verb plus object (never bare Submit, OK, or Confirm). Avoid decorative em-dashes, trailing dots, pilcrows, or section signs. Never show unmeasured stats. Format dates, currency, and units one consistent way everywhere.
- **Hierarchy:** One filled primary button per view; keep secondary actions quiet. Badge only exceptions, not every normal row. Stick to 3 to 4 font sizes (keep mobile form inputs at least 16px so iOS does not zoom) and differentiate with weight and color. Put main content before unasked-for greetings, filters, or KPI strips. Use one control pattern for one kind of job.
- **Alignment:** Align left and right edges per column to 0px variance. Keep page width and side margins consistent across pages and tabs. Use one spacing scale (such as 4, 8, 12, 16, 24, 32px) so equal relationships share the same gap.
- **Behavior:** Make whole cards and rows clickable when they open one destination, keeping inner controls independent. Put row/card hover fills inside `@media (hover: hover)`. Never stack one dialog on top of another. Reserve dimensions for media and messages that are certain to load; take no space for optional ones. Match loading skeletons to real layout and show empty states only after loading finishes. Use thin, non-shifting scrollbars (`scrollbar-width: thin`, `scrollbar-gutter: stable`).

For full audits, measurements, and the structured report format, invoke the `unslop-ui` skill. Use `design-principles`, `project-goals`, and `empirical-research` to lock project taste rules, measurable quality bars, and pre-build evidence checks.
