import { CURRENT_SCHEMA_VERSION, projectConfigSchema } from "../../config/project-schema.ts";
import type { ProjectConfig } from "../../types/project-config.ts";

export const PROJECT_STORAGE_KEY = "launchkit:project:v1";
export type StorageLoadResult =
  | { status: "missing" }
  | { status: "valid"; config: ProjectConfig }
  | { status: "invalid"; message: string }
  | { status: "unsupported"; version: number }
  | { status: "unavailable"; message: string };

export type StorageSaveResult =
  | { ok: true }
  | { ok: false; message: string };

function getStorage(): Storage {
  if (typeof window === "undefined" || !window.localStorage) {
    throw new Error("LocalStorage is unavailable in this environment.");
  }
  return window.localStorage;
}

export function loadProject(): StorageLoadResult {
  try {
    const raw = getStorage().getItem(PROJECT_STORAGE_KEY);
    if (raw === null) return { status: "missing" };

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return { status: "invalid", message: "Saved project contains invalid JSON." };
    }

    if (typeof parsed !== "object" || parsed === null || !("schemaVersion" in parsed) || typeof parsed.schemaVersion !== "number") {
      return { status: "invalid", message: "Saved project has no valid schema version." };
    }
    if (parsed.schemaVersion === 1) {
      const legacy = parsed as Record<string, unknown>;
      const brand = legacy.brand as Record<string, unknown> | undefined;
      const hero = legacy.hero as Record<string, unknown> | undefined;
      const features = Array.isArray(legacy.features) ? legacy.features as Array<Record<string, unknown>> : [];
      const migrated = projectConfigSchema.safeParse({
        ...legacy,
        schemaVersion: CURRENT_SCHEMA_VERSION,
        brand: { ...brand, logoAssetId: undefined },
        hero: { ...hero, imageAssetIds: [] },
        features: features.map((feature) => ({ ...feature, imageAssetId: undefined })),
        assets: [],
        gallery: { enabled: false, items: [] },
      });
      if (!migrated.success) return { status: "invalid", message: "Saved project failed configuration validation." };
      return { status: "valid", config: migrated.data };
    }
    if (parsed.schemaVersion !== CURRENT_SCHEMA_VERSION) {
      return { status: "unsupported", version: parsed.schemaVersion };
    }

    const result = projectConfigSchema.safeParse(parsed);
    if (!result.success) return { status: "invalid", message: "Saved project failed configuration validation." };
    return { status: "valid", config: result.data };
  } catch (error) {
    return { status: "unavailable", message: error instanceof Error ? error.message : "LocalStorage could not be read." };
  }
}

export function saveProject(config: ProjectConfig): StorageSaveResult {
  const validation = projectConfigSchema.safeParse(config);
  if (!validation.success) return { ok: false, message: "Project failed validation and was not saved." };

  try {
    getStorage().setItem(PROJECT_STORAGE_KEY, JSON.stringify(validation.data));
    return { ok: true };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Project could not be saved." };
  }
}

export function clearProject(): StorageSaveResult {
  try {
    getStorage().removeItem(PROJECT_STORAGE_KEY);
    return { ok: true };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Project could not be cleared." };
  }
}

export function migrateProject(config: ProjectConfig): ProjectConfig {
  if (config.schemaVersion === 1) {
    const legacy = config as ProjectConfig & { schemaVersion: 1 };
    return projectConfigSchema.parse({
      ...legacy,
      schemaVersion: CURRENT_SCHEMA_VERSION,
      brand: { ...legacy.brand, logoAssetId: undefined },
      hero: { ...legacy.hero, imageAssetIds: [] },
      features: legacy.features.map((feature) => ({ ...feature, imageAssetId: undefined })),
      assets: [],
      gallery: { enabled: false, items: [] },
    });
  }
  return projectConfigSchema.parse(config);
}
