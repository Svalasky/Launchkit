# LAUNCHKIT

**Build. Preview. Export.**

LAUNCHKIT is a lightweight, configuration-based landing page builder. Choose a curated template, customize content and theme settings, preview responsive layouts, and export a standalone static website.

## Product scope

MVP templates:
- Minimalist
- Modern SaaS
- Creative Studio

MVP capabilities:
- Structured content editing.
- Theme customization.
- Desktop/tablet/mobile preview.
- Local project persistence.
- Static HTML/CSS/JavaScript ZIP export.
- JSON project export.

LAUNCHKIT is not a drag-and-drop website builder. It does not require a backend or paid API for MVP.

## Documentation

- `PRD.md` — product requirements and scope.
- `AGENTS.md` — instructions for AI coding agents.
- `docs/TECHNICAL-ARCHITECTURE.md` — architecture and data contracts.
- `docs/DESIGN-SYSTEM.md` — visual and component rules.
- `docs/EXPORT-SPECIFICATION.md` — standalone export requirements.
- `docs/DEVELOPMENT-ROADMAP.md` — implementation phases.
- `CHANGELOG.md` — project changes.

## Development status

Phases 1–5 are implemented: application foundation, configuration and templates, editor and live preview, local persistence, and static website ZIP export. Export validation and build checks are recorded in `CHANGELOG.md`.

## Local development

After project initialization:

```bash
npm install
npm run dev
```

Use the package manager and scripts actually present in `package.json`. Do not assume these commands exist before setup.

## Product workflow

1. Select a template.
2. Edit content.
3. Customize theme.
4. Preview responsive layouts.
5. Export website ZIP.
6. Deploy the extracted static website.

## License

The application source license and the license granted to end users for exported websites must be defined before public distribution. Do not assume third-party fonts, icons, images, or other assets are commercially licensed without verification.
