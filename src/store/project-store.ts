import { create } from "zustand";
import { projectConfigSchema } from "@/config/project-schema";
import { defaultProject } from "@/data/default-project";
import type { FAQItem, FeatureItem, GalleryItem, ImageAssetRef, PricingPlan, ProjectConfig, TemplateId, Testimonial } from "@/types/project-config";

interface ProjectActions {
  hydrateProject: (config: ProjectConfig) => void;
  resetProject: () => void;
  updateProjectName: (projectName: string) => void;
  updateBrand: (patch: Partial<ProjectConfig["brand"]>) => void;
  updateHero: (patch: Partial<ProjectConfig["hero"]>) => void;
  updateTheme: (patch: Partial<ProjectConfig["theme"]>) => void;
  setTemplate: (template: TemplateId) => void;
  addImageAsset: (asset: ImageAssetRef) => void;
  updateImageAsset: (asset: ImageAssetRef) => void;
  replaceImageAsset: (oldId: string, asset: ImageAssetRef) => boolean;
  rollbackImageAssetReplacement: (newId: string, asset: ImageAssetRef) => void;
  removeImageAsset: (id: string) => void;
  setLogoAsset: (id?: string) => void;
  setHeroImages: (ids: string[]) => void;
  setFeatureImage: (featureId: string, assetId?: string) => void;
  setGalleryEnabled: (enabled: boolean) => void;
  addGalleryItem: (item: GalleryItem) => void;
  updateGalleryItem: (id: string, patch: Partial<Pick<GalleryItem, "title" | "caption">>) => void;
  removeGalleryItem: (id: string) => void;
  moveGalleryItem: (id: string, direction: -1 | 1) => void;
  updateSocialProof: (patch: Partial<ProjectConfig["socialProof"]>) => void;
  updateFeature: (id: string, patch: Partial<Omit<FeatureItem, "id">>) => void;
  addFeature: () => void;
  removeFeature: (id: string) => void;
  updatePricingPlan: (id: string, patch: Partial<Omit<PricingPlan, "id">>) => void;
  addPricingPlan: () => void;
  removePricingPlan: (id: string) => void;
  addPricingFeature: (id: string) => void;
  updatePricingFeature: (id: string, index: number, value: string) => void;
  removePricingFeature: (id: string, index: number) => void;
  updateTestimonial: (id: string, patch: Partial<Omit<Testimonial, "id">>) => void;
  addTestimonial: () => void;
  removeTestimonial: (id: string) => void;
  updateFaq: (id: string, patch: Partial<Omit<FAQItem, "id">>) => void;
  addFaq: () => void;
  removeFaq: (id: string) => void;
}

type ProjectStore = { config: ProjectConfig } & ProjectActions;

const makeId = (prefix: string) => `${prefix}-${globalThis.crypto.randomUUID()}`;

export const useProjectStore = create<ProjectStore>((set) => ({
  config: structuredClone(defaultProject),
  hydrateProject: (config) => set({ config }),
  resetProject: () => set({ config: structuredClone(defaultProject) }),
  updateProjectName: (projectName) => set((state) => ({ config: { ...state.config, projectName } })),
  updateBrand: (patch) => set((state) => ({ config: { ...state.config, brand: { ...state.config.brand, ...patch } } })),
  updateHero: (patch) => set((state) => ({ config: { ...state.config, hero: { ...state.config.hero, ...patch } } })),
  updateTheme: (patch) => set((state) => ({ config: { ...state.config, theme: { ...state.config.theme, ...patch } } })),
  setTemplate: (template) => set((state) => ({ config: { ...state.config, template } })),
  addImageAsset: (asset) => set((state) => ({ config: { ...state.config, assets: [...state.config.assets, asset] } })),
  updateImageAsset: (asset) => set((state) => ({ config: { ...state.config, assets: state.config.assets.map((item) => item.id === asset.id ? asset : item) } })),
  replaceImageAsset: (oldId, asset) => {
    let replaced = false;
    set((state) => {
      if (!state.config.assets.some((item) => item.id === oldId)) return state;
      replaced = true;
      return { config: {
        ...state.config,
        assets: [...state.config.assets.filter((item) => item.id !== oldId), asset],
        brand: state.config.brand.logoAssetId === oldId ? { ...state.config.brand, logoAssetId: asset.id } : state.config.brand,
        hero: { ...state.config.hero, imageAssetIds: state.config.hero.imageAssetIds.map((id) => id === oldId ? asset.id : id) },
        features: state.config.features.map((feature) => feature.imageAssetId === oldId ? { ...feature, imageAssetId: asset.id } : feature),
        gallery: { ...state.config.gallery, items: state.config.gallery.items.map((item) => item.assetId === oldId ? { ...item, assetId: asset.id } : item) },
      } };
    });
    return replaced;
  },
  rollbackImageAssetReplacement: (newId, asset) => set((state) => ({ config: {
    ...state.config,
    assets: [...state.config.assets.filter((item) => item.id !== newId), asset],
    brand: state.config.brand.logoAssetId === newId ? { ...state.config.brand, logoAssetId: asset.id } : state.config.brand,
    hero: { ...state.config.hero, imageAssetIds: state.config.hero.imageAssetIds.map((id) => id === newId ? asset.id : id) },
    features: state.config.features.map((feature) => feature.imageAssetId === newId ? { ...feature, imageAssetId: asset.id } : feature),
    gallery: { ...state.config.gallery, items: state.config.gallery.items.map((item) => item.assetId === newId ? { ...item, assetId: asset.id } : item) },
  } })),
  removeImageAsset: (id) => set((state) => ({ config: { ...state.config, assets: state.config.assets.filter((asset) => asset.id !== id), brand: state.config.brand.logoAssetId === id ? { ...state.config.brand, logoAssetId: undefined } : state.config.brand, hero: { ...state.config.hero, imageAssetIds: state.config.hero.imageAssetIds.filter((assetId) => assetId !== id) }, features: state.config.features.map((feature) => feature.imageAssetId === id ? { ...feature, imageAssetId: undefined } : feature), gallery: { ...state.config.gallery, items: state.config.gallery.items.filter((item) => item.assetId !== id) } } })),
  setLogoAsset: (id) => set((state) => ({ config: { ...state.config, brand: { ...state.config.brand, logoAssetId: id } } })),
  setHeroImages: (ids) => set((state) => ({ config: { ...state.config, hero: { ...state.config.hero, imageAssetIds: ids } } })),
  setFeatureImage: (featureId, assetId) => set((state) => ({ config: { ...state.config, features: state.config.features.map((feature) => feature.id === featureId ? { ...feature, imageAssetId: assetId } : feature) } })),
  setGalleryEnabled: (enabled) => set((state) => ({ config: { ...state.config, gallery: { ...state.config.gallery, enabled } } })),
  addGalleryItem: (item) => set((state) => ({ config: { ...state.config, gallery: { ...state.config.gallery, items: [...state.config.gallery.items, item] } } })),
  updateGalleryItem: (id, patch) => set((state) => ({ config: { ...state.config, gallery: { ...state.config.gallery, items: state.config.gallery.items.map((item) => item.id === id ? { ...item, ...patch } : item) } } })),
  removeGalleryItem: (id) => set((state) => ({ config: { ...state.config, gallery: { ...state.config.gallery, items: state.config.gallery.items.filter((item) => item.id !== id) } } })),
  moveGalleryItem: (id, direction) => set((state) => { const items = [...state.config.gallery.items]; const index = items.findIndex((item) => item.id === id); const target = index + direction; if (index < 0 || target < 0 || target >= items.length) return state; [items[index], items[target]] = [items[target], items[index]]; return { config: { ...state.config, gallery: { ...state.config.gallery, items } } }; }),
  updateSocialProof: (patch) => set((state) => ({ config: { ...state.config, socialProof: { ...state.config.socialProof, ...patch } } })),
  updateFeature: (id, patch) => set((state) => ({ config: { ...state.config, features: state.config.features.map((item) => item.id === id ? { ...item, ...patch } : item) } })),
  addFeature: () => set((state) => state.config.features.length >= 12 ? state : ({ config: { ...state.config, features: [...state.config.features, { id: makeId("feature"), title: "New feature", description: "Describe what makes this valuable.", icon: "spark" }] } })),
  removeFeature: (id) => set((state) => state.config.features.length <= 1 ? state : ({ config: { ...state.config, features: state.config.features.filter((item) => item.id !== id) } })),
  updatePricingPlan: (id, patch) => set((state) => ({ config: { ...state.config, pricing: state.config.pricing.map((item) => item.id === id ? { ...item, ...patch } : item) } })),
  addPricingPlan: () => set((state) => state.config.pricing.length >= 6 ? state : ({ config: { ...state.config, pricing: [...state.config.pricing, { id: makeId("plan"), name: "New plan", price: "$0", period: "per month", description: "A clear starting point for your customers.", features: ["Add a plan feature"], ctaLabel: "Get started", highlighted: false }] } })),
  removePricingPlan: (id) => set((state) => state.config.pricing.length <= 1 ? state : ({ config: { ...state.config, pricing: state.config.pricing.filter((item) => item.id !== id) } })),
  addPricingFeature: (id) => set((state) => ({ config: { ...state.config, pricing: state.config.pricing.map((plan) => plan.id === id && plan.features.length < 12 ? { ...plan, features: [...plan.features, "Add a plan feature"] } : plan) } })),
  updatePricingFeature: (id, index, value) => set((state) => ({ config: { ...state.config, pricing: state.config.pricing.map((plan) => plan.id === id ? { ...plan, features: plan.features.map((item, itemIndex) => itemIndex === index ? value : item) } : plan) } })),
  removePricingFeature: (id, index) => set((state) => ({ config: { ...state.config, pricing: state.config.pricing.map((plan) => plan.id === id && plan.features.length > 1 ? { ...plan, features: plan.features.filter((_, itemIndex) => itemIndex !== index) } : plan) } })),
  updateTestimonial: (id, patch) => set((state) => ({ config: { ...state.config, testimonials: state.config.testimonials.map((item) => item.id === id ? { ...item, ...patch } : item) } })),
  addTestimonial: () => set((state) => state.config.testimonials.length >= 12 ? state : ({ config: { ...state.config, testimonials: [...state.config.testimonials, { id: makeId("quote"), name: "Customer name", position: "Role, Company", content: "Share a thoughtful customer reflection here." }] } })),
  removeTestimonial: (id) => set((state) => state.config.testimonials.length <= 1 ? state : ({ config: { ...state.config, testimonials: state.config.testimonials.filter((item) => item.id !== id) } })),
  updateFaq: (id, patch) => set((state) => ({ config: { ...state.config, faqs: state.config.faqs.map((item) => item.id === id ? { ...item, ...patch } : item) } })),
  addFaq: () => set((state) => state.config.faqs.length >= 20 ? state : ({ config: { ...state.config, faqs: [...state.config.faqs, { id: makeId("faq"), question: "Add a customer question", answer: "Write a clear and helpful answer." }] } })),
  removeFaq: (id) => set((state) => state.config.faqs.length <= 1 ? state : ({ config: { ...state.config, faqs: state.config.faqs.filter((item) => item.id !== id) } })),
}));

export function validateCurrentProject() {
  return projectConfigSchema.safeParse(useProjectStore.getState().config);
}
