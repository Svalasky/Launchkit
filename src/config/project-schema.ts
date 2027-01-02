import { z } from "zod";

export const CURRENT_SCHEMA_VERSION = 2;
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
export const MAX_PROJECT_ASSET_BYTES = 25 * 1024 * 1024;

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
const imageAsset = z.object({
  id: stableId,
  filename: z.string().trim().min(1).max(160),
  mimeType: z.enum(["image/jpeg", "image/png", "image/webp"]),
  size: z.number().int().positive().max(MAX_IMAGE_SIZE_BYTES),
  kind: z.enum(["logo", "hero", "feature", "gallery"]),
  width: z.number().int().positive().max(12000),
  height: z.number().int().positive().max(12000),
});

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
    logoAssetId: stableId.optional(),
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
    imageAssetIds: z.array(stableId).max(20).default([]),
  }),
  features: z.array(z.object({
    id: stableId,
    title: text(80),
    description: text(300),
    icon: text(40),
    imageAssetId: stableId.optional(),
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
  assets: z.array(imageAsset).max(100),
  gallery: z.object({
    enabled: z.boolean(),
    items: z.array(z.object({ id: stableId, assetId: stableId, title: text(100).optional(), caption: text(300).optional() })).max(30),
  }),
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

  const assetIds = config.assets.map((asset) => asset.id);
  if (new Set(assetIds).size !== assetIds.length) context.addIssue({ code: "custom", path: ["assets"], message: "Each asset must have a unique id" });
  if (config.assets.reduce((total, asset) => total + asset.size, 0) > MAX_PROJECT_ASSET_BYTES) context.addIssue({ code: "custom", path: ["assets"], message: "Project images exceed the 25 MB total limit" });
  const knownAssetIds = new Set(assetIds);
  const references = [config.brand.logoAssetId, ...config.hero.imageAssetIds, ...config.features.map((feature) => feature.imageAssetId), ...config.gallery.items.map((item) => item.assetId)].filter((id): id is string => Boolean(id));
  for (const id of references) if (!knownAssetIds.has(id)) context.addIssue({ code: "custom", path: ["assets"], message: `Referenced image asset ${id} is missing` });
  const galleryIds = config.gallery.items.map((item) => item.id);
  if (new Set(galleryIds).size !== galleryIds.length) context.addIssue({ code: "custom", path: ["gallery", "items"], message: "Each gallery item must have a unique id" });
});

export const portableProjectConfigSchema = projectConfigSchema.safeExtend({
  assets: z.array(imageAsset.extend({ data: z.string().min(1) })).max(100),
}).superRefine((config, context) => {
  let totalBytes = 0;
  for (const asset of config.assets) {
    try {
      const binary = atob(asset.data);
      if (binary.length !== asset.size) context.addIssue({ code: "custom", path: ["assets"], message: `Image data for ${asset.filename} does not match declared size` });
      totalBytes += binary.length;
    } catch {
      context.addIssue({ code: "custom", path: ["assets"], message: `Image data for ${asset.filename} is invalid base64` });
    }
  }
  if (totalBytes > MAX_PROJECT_ASSET_BYTES) context.addIssue({ code: "custom", path: ["assets"], message: "Project images exceed the 25 MB total limit" });
});
