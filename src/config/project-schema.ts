import { z } from "zod";

export const CURRENT_SCHEMA_VERSION = 1;

const text = (max: number) => z.string().trim().min(1).max(max);
const url = z.string().trim().min(1).max(2048).refine((value) => {
  if (value.startsWith("#") && value.length > 1) return true;
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  try {
    return ["http:", "https:", "mailto:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}, "Use an http, https, mailto, or safe relative URL");
const color = z.string().regex(/^#(?:[\da-fA-F]{3}|[\da-fA-F]{6})$/, "Use a 3- or 6-digit hex color");
const stableId = z.string().trim().min(1).max(80).regex(/^[\w-]+$/);

const ctaSchema = z.object({ label: text(60), url });

export const projectConfigSchema = z.object({
  schemaVersion: z.literal(CURRENT_SCHEMA_VERSION),
  projectName: text(80),
  template: z.enum(["minimalist", "modern-saas", "creative-studio"]),
  brand: z.object({
    name: text(80),
    logoText: text(24),
    logoUrl: url.optional(),
    copyright: text(160),
  }),
  theme: z.object({
    primary: color,
    background: color,
    surface: color,
    text: color,
    secondaryText: color,
    border: color,
    accent: color,
    fontFamily: text(80),
    headingScale: z.number().min(0.8).max(1.4),
    bodyScale: z.number().min(0.85).max(1.25),
    radius: z.number().int().min(0).max(24),
    sectionSpacing: z.number().int().min(32).max(160),
    buttonStyle: z.enum(["solid", "outline"]),
  }),
  hero: z.object({
    eyebrow: text(80),
    headline: text(180),
    description: text(600),
    primaryCta: ctaSchema,
    secondaryCta: ctaSchema.optional(),
  }),
  features: z.array(z.object({
    id: stableId,
    title: text(80),
    description: text(300),
    icon: text(40),
  })).min(1).max(12),
  socialProof: z.object({
    title: text(100),
    brands: z.array(text(48)).min(1).max(16),
  }),
  pricing: z.array(z.object({
    id: stableId,
    name: text(60),
    price: text(24),
    period: text(32),
    description: text(180),
    features: z.array(text(100)).min(1).max(12),
    ctaLabel: text(60),
    highlighted: z.boolean(),
  })).min(1).max(6),
  testimonials: z.array(z.object({
    id: stableId,
    name: text(80),
    position: text(100),
    content: text(500),
  })).min(1).max(12),
  faqs: z.array(z.object({
    id: stableId,
    question: text(180),
    answer: text(600),
  })).min(1).max(20),
}).strict().superRefine((config, context) => {
  const collections = [
    ["features", config.features],
    ["pricing", config.pricing],
    ["testimonials", config.testimonials],
    ["faqs", config.faqs],
  ] as const;

  for (const [field, items] of collections) {
    const ids = items.map((item) => item.id);
    if (new Set(ids).size !== ids.length) {
      context.addIssue({ code: "custom", path: [field], message: `Each ${field} item must have a unique id` });
    }
  }
});
