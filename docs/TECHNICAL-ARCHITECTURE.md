# LAUNCHKIT — Technical Architecture

**Version:** 1.0  
**Status:** Approved architecture baseline

## 1. Principles

1. One project configuration is the source of truth.
2. Preview and export share the same content and design tokens.
3. Core functionality runs client-side.
4. No backend or paid API is required.
5. Templates are modular and reusable.
6. Exported websites run independently.
7. Validate data at runtime.
8. Keep dependencies minimal.

## 2. High-level architecture

```text
Editor UI
   |
   v
Zustand Project Store
   |
   v
Validated ProjectConfig
   |                    |
   v                    v
Preview Renderer     Export Renderer
   |                    |
   v                    v
Preview Surface      HTML + CSS + JS
                        |
                        v
                     JSZip
                        |
                        v
                    ZIP Download

Project Store ---> LocalStorage Adapter
ProjectConfig image refs ---> IndexedDB asset adapter
```

## 3. Recommended stack

- Next.js App Router: application framework.
- TypeScript: static typing.
- Tailwind CSS: application styling.
- Zustand: project and UI state.
- Zod: runtime schema validation.
- Lucide React: icons.
- JSZip: ZIP generation.
- LocalStorage: local persistence.
- IndexedDB: local image blob persistence; LocalStorage stores metadata and stable IDs only.

Use compatible stable versions and commit the lockfile. Avoid adding dependencies without a clear need.

## 4. Suggested source structure

```text
src/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── components/
│   ├── editor/
│   ├── preview/
│   ├── controls/
│   └── ui/
├── templates/
│   ├── minimalist/
│   ├── modern-saas/
│   └── creative-studio/
├── config/
├── data/
├── store/
├── types/
└── lib/
    ├── validation/
    ├── storage/
    └── export/
```

## 5. Project configuration contract

The following is a conceptual TypeScript contract. Implement matching Zod validation; do not treat TypeScript types as runtime validation.

```ts
type TemplateId =
  | "minimalist"
  | "modern-saas"
  | "creative-studio";

interface ProjectConfig {
  schemaVersion: number;
  projectName: string;
  template: TemplateId;
  brand: {
    name: string;
    logoText: string;
    logoUrl?: string;
    logoAssetId?: string;
    copyright: string;
  };
  theme: {
    primary: string;
    background: string;
    surface: string;
    text: string;
    secondaryText: string;
    border: string;
    accent: string;
    fontFamily: string;
    radius: number;
    sectionSpacing: number;
    buttonStyle: "solid" | "outline";
  };
  hero: {
    eyebrow: string;
    headline: string;
    description: string;
    primaryCta: { label: string; url: string };
    secondaryCta?: { label: string; url: string };
    imageAssetIds: string[];
  };
  features: FeatureItem[];
  socialProof: {
    title: string;
    brands: string[];
  };
  pricing: PricingPlan[];
  testimonials: Testimonial[];
  faqs: FAQItem[];
  assets: ImageAssetRef[];
  gallery: { enabled: boolean; items: GalleryItem[] };
}

interface ImageAssetRef { id: string; filename: string; mimeType: "image/jpeg" | "image/png" | "image/webp"; size: number; kind: "logo" | "hero" | "feature" | "gallery"; width: number; height: number; }
interface GalleryItem { id: string; assetId: string; title?: string; caption?: string; }

interface FeatureItem {
  id: string;
  title: string;
  description: string;
  icon: string;
}

interface PricingPlan {
  id: string;
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  ctaLabel: string;
  highlighted: boolean;
}

interface Testimonial {
  id: string;
  name: string;
  position: string;
  content: string;
}

interface FAQItem {
  id: string;
  question: string;
  answer: string;
}
```

Rules:
- Stable IDs for repeated items.
- No React elements, functions, or component instances in config.
- Optional values remain optional.
- Schema version supports future migrations.
- Validate colors, lengths, enumerations, and URLs.

## 6. Template engine

Create a template registry mapping `TemplateId` to a renderer.

```tsx
<WebsiteRenderer config={projectConfig} />
```

Each template:
- Accepts the shared project configuration.
- Renders supported content.
- Uses shared theme tokens.
- Implements responsive behavior.
- Has a distinct composition.
- Does not duplicate editor state or editor logic.

Switching templates must preserve compatible content and theme settings.

## 7. Preview renderer

Provide Desktop (1440px), Tablet (768px), and Mobile (375px) preview presets.

The preview:
- Updates after project configuration changes.
- Scrolls independently.
- Does not mutate project state when viewport changes.
- Does not execute arbitrary user HTML or JavaScript.

An isolated iframe or equivalent isolated preview surface may be used. If using an iframe, establish a controlled rendering mechanism and do not pass untrusted executable markup into it.

## 8. State management

Separate:
- Project data store: configuration and editing actions.
- UI store: active panel, viewport, export progress, and transient state.

Avoid storing derived preview HTML in Zustand. Use selectors to reduce unnecessary re-renders. Update project state immutably.

## 9. Persistence

Storage key: `launchkit:project:v1` (key retained for compatibility; payload schema is v2)

Provide a storage adapter with:
- `save(config)`
- `load()`
- `clear()`

Requirements:
- Debounce writes.
- Validate before save and after load.
- Restore valid projects after refresh.
- Handle corrupted or outdated data gracefully.
- Provide a default project.
- Confirm before reset.
- Keep image bytes in IndexedDB; reject missing blobs during export and clear blobs on reset.
- Limit images to 5 MB each and 25 MB total.

## 10. Export engine

Keep export generation in pure or mostly pure functions:
- Validate configuration.
- Render template-specific HTML.
- Generate CSS from template rules and theme tokens.
- Generate only required interaction JavaScript.
- Package files using JSZip.
- Trigger download in the browser.

Detailed output contract is in `EXPORT-SPECIFICATION.md`.

## 11. Security

- Escape user text in generated HTML.
- Validate URL schemes; reject `javascript:`.
- Do not execute user-provided JavaScript.
- Do not inject arbitrary HTML.
- Validate colors and numeric design tokens.
- Sanitize generated file names.
- Treat LocalStorage as untrusted input.

## 12. Testing

Unit:
- Zod schemas.
- URL and color validation.
- Storage adapter.
- HTML/CSS/JS generation.

Integration:
- Template switching.
- Editor updates.
- Preview synchronization.
- Persistence restoration.
- ZIP and JSON export.

Manual:
- Desktop, tablet, mobile.
- Chrome, Firefox, Edge, Safari where available.
- Extract and open exported website independently.

## 13. Architecture completion

Architecture implementation is complete when shared configuration drives editor, preview, persistence, and export, and exported output works without LAUNCHKIT.
