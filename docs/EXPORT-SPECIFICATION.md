# LAUNCHKIT — Export Specification

**Version:** 1.0  
**Status:** Required MVP contract

## 1. Purpose

The export engine converts a validated `ProjectConfig` into a standalone static website.

The exported website must not depend on the LAUNCHKIT application, Next.js runtime, a backend, or a build process.

## 2. Supported export formats

### Website ZIP
A downloadable archive containing:
- HTML.
- CSS.
- JavaScript for supported interactions.
- Any locally packaged assets.
- A short README with usage notes.

### Project JSON
A readable serialization of the project configuration, including schema version.

Implemented as a validated `.json` download with an indented `ProjectConfig` payload. The generated file preserves template, content, theme, optional fields, enabled states, repeated-item IDs, and uploaded image bytes as base64. It excludes transient editor state and is not a JSON import format.

## 3. ZIP structure

```text
launchkit-export/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── script.js
├── assets/
│   └── <stable-id>.<jpg|png|webp>
└── README.txt
```

Only include folders and files that are needed. Empty asset folders may be omitted.

## 4. Export pipeline

```text
ProjectConfig
    |
    v
Runtime Validation (Zod)
    |
    v
Template Selection
    |
    v
HTML Generation
    |
    +---- CSS Generation
    |
    +---- JavaScript Generation
    |
    +---- Asset Reference Resolution
    |
    v
ZIP Packaging (JSZip)
    |
    v
Browser Download
```

Generation should be deterministic for the same configuration and generator version, except for intentionally generated metadata.

## 5. HTML requirements

- Valid HTML5 document.
- Correct `lang` attribute (initially `en`).
- Responsive viewport metadata.
- Page title and meta description.
- Semantic landmarks and headings.
- Accessible link text.
- Escaped user-provided text.
- Valid internal anchors.
- No application-only scripts or dependencies.

## 6. CSS requirements

- CSS custom properties for theme values.
- Template-specific layout rules.
- Responsive breakpoints.
- Focus-visible styles.
- Reduced-motion support where animation exists.
- No dependency on Tailwind runtime or a CSS framework.
- Avoid inline styles for the entire page; use a generated stylesheet.

## 7. JavaScript requirements

Only ship scripts required for implemented interactions:
- Mobile navigation toggle.
- FAQ accordion, if the selected template uses it.
- Optional smooth scrolling when appropriate.

Do not ship:
- React.
- Next.js runtime.
- Zustand.
- Editor state.
- Arbitrary user scripts.
- Unused libraries.

Use progressive enhancement where practical so content remains readable if JavaScript is unavailable.

## 8. Asset policy

MVP may reference valid HTTPS image URLs supplied by the user and bundle uploaded local JPEG, PNG, and WebP assets.

Requirements:
- Validate URL protocol.
- Preserve references in exported HTML.
- Do not claim external images are packaged locally; local uploads are bundled under `assets/`.
- Document external asset dependencies.
- Do not bundle third-party assets without confirming redistribution rights.

Local image bytes are stored in IndexedDB. Project JSON embeds base64 bytes for portable backup but JSON import is not supported.

## 9. Security and validation

Before export:
- Validate full configuration.
- Escape text in HTML context.
- Validate URLs and allow only approved protocols such as `https:`, `http:`, and safe relative paths.
- Reject `javascript:` and unsupported protocols.
- Validate color and numeric values.
- Sanitize archive and file names.
- Do not execute or embed user-provided JavaScript or arbitrary HTML.

## 10. Preview parity

Preview and export must share:
- Content schema.
- Template identity.
- Theme tokens.
- Section order.
- Responsive design intent.
- Interaction behavior.

Some differences may occur because the preview is rendered in the application environment while export is static HTML/CSS/JS. Any unavoidable difference must be documented and tested.

## 11. Export README

The generated `README.txt` should explain:
1. Extract the ZIP.
2. Open `index.html` locally to preview.
3. Upload the extracted files to a static hosting provider to publish.
4. Replace external image URLs if needed.
5. Edit HTML/CSS directly for advanced customization.

Do not promise that every hosting provider or browser behaves identically.

## 12. JSON export

Suggested file name: `launchkit-project.json`.

Include:
- `schemaVersion`.
- `projectName`.
- `template`.
- `brand`.
- `theme`.
- All editable content sections.

Exclude:
- React elements.
- Functions.
- DOM nodes.
- Transient UI state.
- Derived preview markup.
- Internal runtime references.

Use pretty-printed JSON.

The filename uses the sanitized project name followed by `-project.json`. Empty or unsupported names fall back to `launchkit-project.json`. The download MIME type is `application/json;charset=utf-8`.

## Image storage and portability

ProjectConfig stores stable image metadata and IDs. Browser image bytes live in IndexedDB to avoid LocalStorage quota pressure. Each image is limited to 5 MB; all project images together are limited to 25 MB. JSON export embeds base64 bytes and refuses export if stored bytes are missing or fail integrity checks. ZIP export writes local files under `assets/` and uses relative paths. Schema v1 projects migrate to v2 with no images and a disabled empty gallery.

## 13. Acceptance tests

1. Export a project for each of the three templates.
2. Confirm ZIP can be extracted.
3. Open `index.html` directly.
4. Check all expected sections.
5. Test navigation and FAQ.
6. Test mobile and desktop widths.
7. Check image references.
8. Inspect browser console.
9. Compare with application preview.
10. Confirm no LAUNCHKIT or Next.js runtime dependency.

A ZIP download alone is not sufficient proof that export works.
