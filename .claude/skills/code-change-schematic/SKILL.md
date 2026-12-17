---
name: code-change-schematic
description: Produce a before/after schematic of a proposed code change (UI mockups plus a module wiring diagram) as a single self-contained HTML page the user can review before any code is written. Use when the user asks to "show me what would change", wants a schematic or diagram of a refactor, or when a change touches several UI surfaces or modules and approval is needed first.
---

# Code-change schematic

Shows exactly what a change will do, in two views, before anything is built:

1. **Surfaces** - before/after mockups of every UI surface the change touches.
2. **Wiring** - a Now/After diagram of which module calls which.

Do not write production code while using this skill. The output is a proposal.

## Steps

1. **Survey the code.** Find every entry point and caller involved: components, menus, commands, settings sections, helpers, storage. Read the real markup and strings so mockups use the actual labels, icons and class names. List duplicated logic and inconsistencies you find.
2. **Split into phases.** Separate changes with no visible effect (refactors, bug fixes) from UI changes that need the user's approval. Each phase gets a title, a tag (`no UI change` or `needs your OK`) and 3-5 bullets.
3. **Decide the surfaces.** One panel per UI surface that changes (menu, dialog, list row, settings page, command palette). Each panel has a Now and an After mockup and a short "what changes" list. Mark new controls with the `.new` dashed outline and removed ones with `.gone`.
4. **Build the wiring data.** Three columns: callers, the shared module (or middle layer), and what it depends on. Each node: title, file path, and one line of what it uses. Class `newn` for new, `bad` for removed or duplicated logic, `hub` for the shared module.
5. **Write the page.** Copy `template.html` from this skill to a scratchpad file, then replace the marked sections: title strip, hero mockup, phase cards, surface panels, the `NOW` and `AFTER` arrays, the fixes table and the decision box. Keep it one file with no external assets except the fonts link.
6. **Match the real app's look in mockups.** Use the app's own labels and icon names. If the project themes with CSS variables (for example Obsidian's `--background-primary`), say in the page which variables the new controls will use. Do not invent styling the codebase lacks.
7. **Publish and ask.** Publish the page with the Artifact tool, give the link, summarize both phases in a few lines, and end with one clear question about which phases to build.

## Rules

- Every label in a mockup must exist in the code or be marked as new.
- Do not put limits on lists in a proposal (no "top 5 files"). If a limit is truly needed, name it as a constant or setting and say what the user sees when it applies.
- State what stays unchanged so the user knows the boundaries.
- Keep the page readable at 400px wide and in dark mode; the template handles both.
- Use sample data in mockups and say once that it is sample.
- Do not claim anything is built. Say "proposal".

## Template placeholders

| Placeholder in `template.html`    | Fill with                                              |
| --------------------------------- | ------------------------------------------------------ |
| `{{TITLE}}`, `{{SUBTITLE}}`       | page name, repo and one-line scope                     |
| `{{HERO_TITLE}}`, `{{HERO_NOTE}}` | the main after-state mockup heading and caption        |
| `{{HERO_MOCKUP}}`                 | HTML of the main mockup using `.modal`, `.row`, `.bar` |
| `{{PHASES}}`                      | `.phase` cards                                         |
| `{{PANELS}}`                      | `.panel` blocks with `.ba` Now/After pairs             |
| `const NOW`, `const AFTER`        | node HTML built with `N(title, path, uses, cls)`       |
| `{{FIXES_TABLE_ROWS}}`            | rows of Where / Today / After                          |
| `{{DECISION}}`                    | the question for the user                              |
