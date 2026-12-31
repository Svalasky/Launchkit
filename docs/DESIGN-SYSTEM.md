# LAUNCHKIT — Design System

**Version:** 1.0  
**Direction:** Minimalist Modern  
**Font:** Manrope

## 1. Design principles

- Clarity over decoration.
- Strong typographic hierarchy.
- Generous but purposeful whitespace.
- Consistent alignment and spacing.
- Subtle borders instead of heavy shadows.
- Distinct template compositions.
- Responsive layouts designed intentionally.

Avoid generic AI-dashboard patterns, excessive gradients, repeated cards, excessive corner rounding, and decorative icons without meaning.

## 2. Color tokens

| Token | Value | Usage |
|---|---|---|
| `--lk-app-bg` | `#F5F5F2` | Application background |
| `--lk-surface` | `#FFFFFF` | Panels and surfaces |
| `--lk-text` | `#171717` | Primary text |
| `--lk-muted` | `#777A73` | Secondary text |
| `--lk-border` | `#DADAD4` | Borders and dividers |
| `--lk-accent` | `#777A73` | Primary accent |
| `--lk-warm-accent` | `#A58B70` | Optional warm accent |

Use semantic aliases in code. Do not scatter raw hex values across components.

The exported website theme is user-configurable and should not be forced to use the application UI palette.

## 3. Typography

Primary typeface: Manrope.

Suggested hierarchy:
- Display: 48–64px.
- H1: 40–48px.
- H2: 32–40px.
- H3: 24px.
- Body: 14–16px.
- Small: 12–13px.

Guidance:
- Use weights 400, 500, 600, and 700.
- Keep paragraph line-height comfortable (approximately 1.5–1.7).
- Use tighter line-height for large headings.
- Avoid too many font sizes and weights on one screen.

Use a reliable font-loading strategy and document any external font dependency in exported websites. Do not bundle fonts unless their license permits redistribution.

## 4. Spacing

Use a 4px base scale.

| Token | Value |
|---|---:|
| `space-1` | 4px |
| `space-2` | 8px |
| `space-3` | 12px |
| `space-4` | 16px |
| `space-5` | 20px |
| `space-6` | 24px |
| `space-8` | 32px |
| `space-10` | 40px |
| `space-12` | 48px |
| `space-16` | 64px |
| `space-20` | 80px |
| `space-24` | 96px |
| `space-32` | 128px |

Use larger section spacing on desktop and reduce it intentionally on mobile.

## 5. Layout

Application workspace:
- Maximum width: 1440px.
- Sidebar target width: approximately 280px.
- Toolbar target height: approximately 64px.
- Preview workspace: flexible.
- Use a clear separation between editing controls and preview.

Exported website:
- Suggested content max width: 1120–1200px.
- Use a responsive grid.
- Avoid fixed-width content that causes mobile overflow.
- Section spacing should respond to viewport width.

## 6. Shape and elevation

- Standard radius: 6–12px.
- Inputs and buttons: consistent height and alignment.
- Use borders for separation.
- Shadows should be rare and subtle.
- Do not wrap every content group in a card.

## 7. Component guidance

### Buttons
- Clear primary and secondary variants.
- Visible hover, focus, active, and disabled states.
- Comfortable hit area.
- Do not use buttons for navigation links.

### Inputs
- Always have labels.
- Show validation feedback near the field.
- Keep control dimensions consistent.
- Support keyboard navigation.

### Sidebar
- Group controls by editing task.
- Use concise labels.
- Make active selection obvious without relying only on color.

### Preview toolbar
- Keep viewport controls easy to discover.
- Show current preview mode.
- Export action must have clear feedback.

### Cards
- Use only when content grouping benefits from a surface.
- Prefer whitespace and dividers for simpler groupings.

## 8. Template art direction

### Minimalist
- Typography-led.
- Spacious.
- Restrained color.
- Simple section compositions.
- Strong content hierarchy.

### Modern SaaS
- Product-focused hero.
- Clear feature hierarchy.
- Space for product screenshots.
- Pricing and conversion-focused sections.
- More structured grid.

### Creative Studio
- Editorial typography.
- Asymmetric composition.
- Strong visual rhythm.
- More expressive but still usable.
- Avoid decorative clutter.

The templates must differ in composition, not just theme color.

## 9. Responsive behavior

Preview presets:
- Mobile: 375px.
- Tablet: 768px.
- Desktop: 1440px.

These are preview targets, not the only supported widths.

Requirements:
- No horizontal overflow.
- Navigation adapts to narrow widths.
- Typography scales appropriately.
- Multi-column sections collapse intentionally.
- Buttons remain usable.
- Images preserve sensible aspect ratios.

## 10. Accessibility

- Semantic HTML.
- Sufficient contrast.
- Visible focus indicators.
- Keyboard-accessible menus and accordions.
- Form labels and useful error messages.
- Respect reduced-motion preferences.
- Do not communicate state through color alone.

## 11. Visual quality checklist

Before approving a screen:
- Check alignment and baseline consistency.
- Check heading line breaks.
- Check whitespace rhythm.
- Check contrast.
- Check mobile composition.
- Remove unnecessary decoration.
- Confirm each section has a clear purpose.
- Ensure all three templates have distinct identities.
