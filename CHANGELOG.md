# Changelog

All notable project changes should be recorded here.

Implementation phases 1–8.1 are complete; Phase 9 release-readiness audit is in progress.

## [Unreleased]

### Approved
- Product name: LAUNCHKIT.
- Configuration-based editor; no drag-and-drop.
- Three initial templates: Minimalist, Modern SaaS, Creative Studio.
- Static HTML/CSS/JavaScript ZIP export.
- JSON project configuration export.
- LocalStorage persistence.
- No backend or paid API in MVP.
- Image uploads use IndexedDB; project JSON embeds base64 image bytes and does not support import.

### Documentation
- Initial PRD.
- Initial technical architecture.
- Initial design system.
- Initial export specification.
- Initial development roadmap.
- AI coding-agent instructions.

### Implemented
- Phase 1: Next.js foundation, design tokens, responsive application shell, and reusable controls.
- Phase 2: validated ProjectConfig, default project, and three distinct template renderers.
- Phase 3: Zustand editor state, structured controls, and live responsive preview.
- Phase 4: validated LocalStorage persistence, debounced autosave, save status, and confirmed reset.
- Phase 5: standalone HTML/CSS/JavaScript website ZIP export for all three templates.
- Phase 6: editable project JSON export with validated project configuration.
- Phase 7: desktop, tablet, and mobile browser QA, plus export regression coverage.
- Phase 8: image uploads, IndexedDB persistence, hero/gallery carousels, portable JSON bytes, and ZIP-bundled local assets.
- Phase 8.1: image persistence and export integrity QA; fixed replacement cleanup and lint warnings.
