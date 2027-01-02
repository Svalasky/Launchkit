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
- Editable project configuration JSON export.
- Local image uploads and optional image carousel.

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

Phases 1–8.1 are implemented: application foundation, three templates, structured editing, responsive preview, local persistence, website ZIP and project JSON exports, image uploads, and carousels. JSON import is not implemented.

## Local development

Install dependencies and start the local app:

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in a browser.

## Browser tests

Install Playwright Chromium once, then run browser tests:

```bash
npx playwright install chromium
npm run test:browser
```

The browser suite tests desktop (`1440 × 900`), tablet (`768 × 1024`), and mobile (`375 × 812`). Screenshot artifacts and traces are generated under `test-results/` and are not committed.

## Project configuration JSON

Choose **Export → Project Configuration JSON** to download the current validated project as an indented `.json` file. It embeds uploaded image bytes as base64 and excludes transient editor state. JSON import is not available. Images use IndexedDB, with a 5 MB per-image and 25 MB total project limit.

## Product workflow

1. Select a template.
2. Edit content.
3. Customize theme.
4. Preview responsive layouts.
5. Export a website ZIP or project configuration JSON.
6. Deploy the extracted static website when exporting ZIP.

The ZIP contains `launchkit-website/index.html`, `css/style.css`, `js/script.js`, `README.txt`, and local uploaded files under `assets/`. Extract the archive, then open `index.html` or upload the folder to static hosting. External image URLs still require network access. Project JSON embeds uploaded images for portability; LAUNCHKIT does not import JSON files.

## Known limitations

- Exported fonts use system fallbacks; font files are not bundled.
- Exported remote images are referenced by URL and are not downloaded into the ZIP.
- Automated browser tests do not perform screenshot pixel comparisons or assistive-technology audits.
- JSON export is a portable backup only. LAUNCHKIT does not import JSON files.
- Local uploads are bundled in ZIP exports. Remote image URLs remain network dependencies.
- Browser storage can be cleared by the user or browser policy; keep project JSON backups for recovery.

## License

The application source license and the license granted to end users for exported websites must be defined before public distribution. Do not assume third-party fonts, icons, images, or other assets are commercially licensed without verification.
