# LAUNCHKIT — Product Requirements Document

**Version:** 1.0  
**Status:** Approved for MVP development  
**Product:** Configuration-based landing page builder  
**Market:** International  
**Primary UI language:** English

## 1. Product summary

LAUNCHKIT helps creators, freelancers, indie developers, startups, and small businesses create professional landing pages without starting from scratch.

Users select a template, edit content and theme settings, preview the result at desktop/tablet/mobile widths, save the project locally, and export a standalone static website.

**Product promise:** Edit → Preview → Export → Deploy.

LAUNCHKIT is not a drag-and-drop website builder. It is a configuration-based editor with curated templates.

## 2. Problem

Building a polished landing page takes design and development time. Hiring help may be expensive, while some website builders are more complex than necessary. Downloadable templates can also require technical customization.

LAUNCHKIT provides a smaller, focused workflow: choose a layout, customize structured content, preview it, and download usable website files.

## 3. Goals

- Make landing page creation approachable.
- Produce visually polished, responsive pages.
- Keep the editing workflow simple.
- Make exported websites independent of LAUNCHKIT.
- Provide a maintainable foundation for future template products.

## 4. Non-goals for MVP

- Drag-and-drop editing.
- AI website generation.
- User accounts or authentication.
- Cloud storage or collaboration.
- Backend database.
- Payment processing.
- Hosting or custom-domain management.
- Direct publishing integrations.
- React/Next.js source export.
- Arbitrary custom HTML or JavaScript.
- PNG screenshot export.
- JSON import (unless added later without compromising core scope).

## 5. Target users

### Freelancers
Need to produce client landing pages faster and reuse layouts.

### Indie developers
Need launch pages for products and prefer downloadable source files.

### Startup founders
Need a credible product page without adopting a complex website platform.

### Small businesses
Need a simple, professional web presence with minimal technical work.

## 6. MVP features

### FR-01 — Template selection
Provide three distinct templates:
1. **Minimalist:** spacious, restrained, typography-led.
2. **Modern SaaS:** product-focused, clear feature and pricing hierarchy.
3. **Creative Studio:** expressive editorial composition for agencies and studios.

Requirements:
- Templates share a common content schema where practical.
- Each template has a distinct layout and visual character.
- Switching templates preserves compatible content and theme settings.
- Switching must not silently discard user content.

Acceptance:
- All three templates can be selected.
- Preview updates after selection.
- Existing content remains available after switching.

### FR-02 — Content editor
Editable content:
- Brand name, logo text, optional logo URL, copyright.
- Hero eyebrow, headline, description, primary CTA, optional secondary CTA.
- Features: title, description, icon identifier; add, edit, remove.
- Social proof: heading and brand/customer names.
- Pricing: plan name, price, billing period, description, feature list, CTA, highlighted state.
- Testimonials: name, position, quote.
- FAQ: question and answer; add, edit, remove.

Acceptance:
- Changes appear in preview.
- Repeated items have stable IDs.
- Inputs have reasonable length limits.
- Invalid URLs are rejected or clearly flagged.

### FR-03 — Theme customization
Users can edit:
- Primary, background, surface, text, secondary text, border, and accent colors.
- Supported font preset.
- Heading/body scale within defined bounds.
- Button style.
- Border radius.
- Section spacing.

Acceptance:
- Theme changes apply consistently.
- Values are validated.
- Exported site uses the selected theme.

### FR-04 — Live preview
Provide Desktop, Tablet, and Mobile viewport presets:
- Desktop: 1440px
- Tablet: 768px
- Mobile: 375px

Requirements:
- Preview updates without a full application reload.
- Preview scrolls independently.
- Viewport changes do not mutate project content.
- Preview uses the same design rules as export.

### FR-05 — Local persistence
Use browser LocalStorage. No account required.

Requirements:
- Save valid project changes automatically, with debouncing.
- Restore project after refresh.
- Validate stored data before use.
- Handle missing, outdated, or corrupted data safely.
- Provide a reset action with confirmation.
- Version the stored schema.

### FR-06 — Static website export
Download a ZIP containing a complete static website.

Expected structure:
```text
launchkit-export/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── script.js
├── assets/
└── README.txt
```

Requirements:
- Export current configuration.
- No LAUNCHKIT runtime dependency.
- No Next.js server required.
- Responsive HTML/CSS.
- Supported interactions work.
- User text is escaped.
- URL protocols are validated.
- Asset references are valid and documented.
- No unnecessary development dependencies in output.

Acceptance:
- ZIP downloads and extracts successfully.
- `index.html` opens independently.
- Navigation and FAQ work.
- Responsive layouts work.
- No critical console errors.
- Export visually matches preview within documented limitations.

### FR-07 — JSON configuration export
Download a readable JSON file containing:
- Schema version.
- Project name.
- Template identifier.
- Brand.
- Theme.
- All editable sections.

Requirements:
- Valid JSON.
- No runtime functions or React objects.
- No transient editor state.
- Human-readable formatting.
- Project JSON export is implemented; JSON import is not part of MVP.

### FR-08 — Image assets and gallery
Users can upload JPEG, PNG, and WebP assets up to 5 MB each and 25 MB total. Assets persist in browser-local IndexedDB and are referenced by stable IDs. Hero image sliders and an optional accessible gallery carousel remain disabled unless configured. ZIP export bundles assets locally; JSON export embeds image bytes.

Project JSON is portable backup output, not an import format. Remote image URLs remain external dependencies in exported websites.

## 7. Main user journey

1. Open LAUNCHKIT.
2. Choose one of three templates.
3. Edit brand and page content.
4. Customize theme.
5. Preview desktop, tablet, and mobile.
6. Project saves locally.
7. Export static website ZIP.
8. Export project JSON if needed.
9. Extract and deploy the website independently.

## 8. Design direction

Minimalist modern: clean, elegant, professional, calm, and functional.

Avoid:
- Excessive gradients.
- Repeated rounded cards.
- Heavy shadows.
- Decorative elements without purpose.
- Generic AI-dashboard styling.
- Repeated identical section compositions.

See `docs/DESIGN-SYSTEM.md`.

## 9. Technical direction

- Next.js App Router for the LAUNCHKIT application.
- TypeScript.
- Tailwind CSS.
- Zustand for editor state.
- Zod for runtime validation.
- Lucide React for icons.
- JSZip for ZIP packaging.
- LocalStorage for persistence.
- Static HTML/CSS/JS export.

See `docs/TECHNICAL-ARCHITECTURE.md` and `docs/EXPORT-SPECIFICATION.md`.

## 10. Monetization hypothesis

MVP is free during validation.

Potential future options:
- Free tier with basic templates and standard export.
- Pro tier with premium templates and expanded controls.
- Paid template packs.

Initial pricing hypotheses only:
- Pro: USD 19–39 one-time.
- Premium template packs: USD 29–59.

Do not implement payments in MVP. Validate demand before committing to pricing.

## 11. Success criteria

MVP is complete when users can:
- Select all three templates.
- Edit supported content.
- Customize supported theme values.
- Preview all viewport presets.
- Refresh and recover saved work.
- Export a complete static website ZIP.
- Export project JSON.
- Open and use the exported website independently.

## 12. Constraints

- AI coding budget: maximum Rp30,000 Vikey balance.
- No paid APIs or services.
- No backend in MVP.
- Keep dependencies minimal.
- Work in small, verifiable phases.
- Do not expand scope without explicit approval.
- Prefer working functionality over feature count.
