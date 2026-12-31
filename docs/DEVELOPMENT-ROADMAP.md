# LAUNCHKIT — Development Roadmap

**Version:** 1.0  
**Approach:** Small, independently verifiable milestones  
**Budget ceiling:** Rp30,000 Vikey balance

## Working rules

- Complete one phase at a time.
- Run local validation before requesting more AI work.
- Do not proceed until the current phase passes its acceptance criteria.
- Do not add out-of-scope features.
- Keep a record of actual Vikey spend; the allocations below are ceilings, not guaranteed token costs.

## Phase 0 — Repository and documentation

Tasks:
- Create project directory.
- Add approved Markdown documents.
- Initialize Git if desired.
- Inspect the local development environment.

Acceptance:
- All documentation exists.
- No application code has been overwritten.
- Repository location is confirmed.

## Phase 1 — Foundation

Tasks:
- Initialize Next.js App Router with TypeScript.
- Configure Tailwind CSS.
- Add basic design tokens.
- Create application shell.
- Create sidebar, toolbar, and preview workspace placeholder.
- Add basic reusable controls.
- Ensure responsive application layout.

Acceptance:
- Development server runs.
- Lint/type checks pass where configured.
- Production build succeeds.
- Application shell is usable on desktop and mobile.

Budget ceiling: Rp5,000.

## Phase 2 — Configuration and template engine

Tasks:
- Define ProjectConfig types.
- Implement matching Zod schema.
- Create default project data.
- Create template registry.
- Implement Minimalist template first.
- Add Modern SaaS and Creative Studio templates.

Acceptance:
- All templates render from the same configuration.
- Switching templates preserves content.
- Validation catches invalid configuration.
- Templates have distinct compositions.

Budget ceiling: Rp7,000.

## Phase 3 — Editor and preview

Tasks:
- Implement brand and hero editing.
- Implement feature, pricing, testimonial, and FAQ editing.
- Implement theme controls.
- Implement desktop/tablet/mobile preview.
- Synchronize editor and preview through shared project state.

Acceptance:
- Every supported field updates preview.
- Repeated items can be added, edited, and removed.
- Viewport switching does not change content.
- No major responsive overflow.

Budget ceiling: Rp8,000.

## Phase 4 — Persistence and export

Tasks:
- Implement LocalStorage adapter.
- Add schema version and safe restoration.
- Add reset confirmation.
- Generate static HTML, CSS, and JavaScript.
- Package website ZIP.
- Generate JSON configuration download.

Acceptance:
- Valid project survives refresh.
- Invalid stored data does not crash the app.
- ZIP extracts and works independently.
- JSON is valid.
- Exported result matches preview within documented limitations.

Budget ceiling: Rp7,000.

## Phase 5 — QA and release preparation

Tasks:
- Test all three templates.
- Test supported browsers and viewport widths.
- Test exported files independently.
- Fix critical defects.
- Complete README and usage documentation.
- Prepare demo deployment and product screenshots.

Acceptance:
- No critical defects.
- Build passes.
- Export acceptance tests pass.
- Licensing and asset provenance are documented.

Budget ceiling: Rp3,000.

## Total budget ceiling

Rp5,000 + Rp7,000 + Rp8,000 + Rp7,000 + Rp3,000 = **Rp30,000**.

Actual spend depends on model pricing, input/output tokens, context size, and retries.

## Release gate

Do not list LAUNCHKIT as a paid product until:
- The exported website is independently usable.
- All included assets have appropriate usage rights.
- Documentation is complete.
- License terms are clear.
- Demo is accessible.
- Product claims match implemented functionality.
