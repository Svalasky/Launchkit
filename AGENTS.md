# AGENTS.md — LAUNCHKIT

## Role

You are the engineering agent working on LAUNCHKIT. Act as a senior frontend engineer with strong design-system and product-quality judgment.

## Source of truth

Read these documents before implementing:
1. `PRD.md`
2. `docs/TECHNICAL-ARCHITECTURE.md`
3. `docs/DESIGN-SYSTEM.md`
4. `docs/EXPORT-SPECIFICATION.md`
5. `docs/DEVELOPMENT-ROADMAP.md`

If instructions conflict, follow this order:
1. Explicit latest user instruction.
2. `PRD.md` for product scope.
3. Technical architecture and export specification for implementation contracts.
4. Design system for visual decisions.
5. This file for working conventions.

Do not silently change approved product decisions. Explain conflicts and ask before expanding scope.

## Product definition

LAUNCHKIT is a configuration-based landing page builder. It is not a drag-and-drop editor.

Core workflow:
**Edit → Preview → Export → Deploy**

MVP includes:
- Minimalist, Modern SaaS, Creative Studio templates.
- Structured content editor.
- Theme customization.
- Desktop/tablet/mobile preview.
- LocalStorage persistence.
- Static HTML/CSS/JS ZIP export.
- JSON configuration export.

MVP excludes:
- Backend, accounts, cloud sync, payments, AI generation, drag-and-drop, hosting integrations, arbitrary HTML/JS, and React/Next.js export.

## Engineering rules

- Inspect the repository before changing files.
- Preserve existing user work.
- Use TypeScript and strict typing.
- Keep modules small and responsibilities clear.
- Use the shared `ProjectConfig` as the single source of truth.
- Preview and export must derive from the same configuration and design rules.
- Keep editor UI state separate from project data.
- Validate external and persisted data with Zod.
- Use stable IDs for repeated content.
- Do not store functions, React elements, or component instances in project configuration.
- Avoid unnecessary abstractions and dependencies.
- Do not introduce backend infrastructure.
- Do not add paid APIs or services.
- Do not use arbitrary user-provided HTML or JavaScript.
- Validate URLs and reject unsafe protocols such as `javascript:`.
- Escape user-provided text when generating HTML.
- Never claim a feature works unless it has been implemented and tested.

## Design rules

Follow `docs/DESIGN-SYSTEM.md`.

The visual result must feel intentional and professionally art-directed, not like a generic AI-generated dashboard.

Avoid excessive gradients, shadows, rounded cards, decorative icons, and repeated section layouts. Prioritize typography, whitespace, alignment, contrast, and responsive composition.

## Workflow

For every task:
1. Inspect relevant files.
2. State a concise implementation plan.
3. Implement only the requested phase.
4. Run relevant lint, type-check, tests, and production build where available.
5. Fix errors caused by the implementation.
6. Report changed files, commands run, results, and known limitations.
7. Stop at the phase boundary and wait for approval.

Do not proceed to the next phase automatically.

## Token and cost discipline

- Keep prompts and repository inspection focused.
- Do not reread the entire repository without a reason.
- Avoid generating large documentation repeatedly.
- Reuse existing components and decisions.
- Do not refactor unrelated code.
- Prefer local commands for validation over additional AI calls.
- If the remaining Vikey budget is low, stop and report what can be validated locally.

## Definition of done

A task is done only when:
- Its acceptance criteria are met.
- No known relevant TypeScript or build errors remain.
- Relevant tests or manual verification are reported.
- Documentation is updated if behavior or architecture changed.
- No unapproved scope was added.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
