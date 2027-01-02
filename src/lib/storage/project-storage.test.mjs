import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
const { defaultProject } = await import("../../data/default-project.ts");
const { PROJECT_STORAGE_KEY, clearProject, loadProject, migrateProject, saveProject } = await import("./project-storage.ts");

let storage;
const originalWindow = globalThis.window;

function installStorage(initial = new Map()) {
  storage = initial;
  globalThis.window = {
    localStorage: {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
      removeItem: (key) => storage.delete(key),
    },
  };
}

afterEach(() => {
  if (originalWindow === undefined) delete globalThis.window;
  else globalThis.window = originalWindow;
});

test("valid project saves, loads, and can be cleared for reset", () => {
  installStorage();
  const config = structuredClone(defaultProject);
  config.projectName = "Test project";
  config.template = "creative-studio";
  config.hero.headline = "Saved hero";
  config.theme.primary = "#112233";
  config.features.push({ id: "feature-test", title: "Two", description: "Another useful feature", icon: "focus" });
  assert.deepEqual(saveProject(config), { ok: true });
  assert.equal(storage.has(PROJECT_STORAGE_KEY), true);
  assert.deepEqual(loadProject(), { status: "valid", config });
  assert.deepEqual(clearProject(), { ok: true });
  assert.deepEqual(loadProject(), { status: "missing" });
});

test("invalid and unknown-version data remain untouched", () => {
  installStorage(new Map([[PROJECT_STORAGE_KEY, JSON.stringify({ schemaVersion: 999, projectName: "Old" })]]));
  const result = loadProject();
  assert.deepEqual(result, { status: "unsupported", version: 999 });
  assert.equal(storage.has(PROJECT_STORAGE_KEY), true);
  storage.set(PROJECT_STORAGE_KEY, "not-json");
  assert.equal(loadProject().status, "invalid");
  assert.equal(storage.get(PROJECT_STORAGE_KEY), "not-json");
});

test("storage access and quota failures return errors instead of throwing", () => {
  delete globalThis.window;
  assert.equal(loadProject().status, "unavailable");
  installStorage();
  globalThis.window.localStorage.setItem = () => { throw new Error("Quota exceeded"); };
  assert.equal(saveProject({}).ok, false);
});

test("schema v1 projects migrate without losing content or theme", () => {
  const legacy = structuredClone(defaultProject);
  legacy.schemaVersion = 1;
  delete legacy.assets;
  delete legacy.gallery;
  delete legacy.hero.imageAssetIds;
  delete legacy.brand.logoAssetId;
  for (const feature of legacy.features) delete feature.imageAssetId;
  const migrated = migrateProject(legacy);
  assert.equal(migrated.schemaVersion, 2);
  assert.equal(migrated.hero.headline, legacy.hero.headline);
  assert.equal(migrated.theme.primary, legacy.theme.primary);
  assert.deepEqual(migrated.assets, []);
  assert.deepEqual(migrated.gallery, { enabled: false, items: [] });
});

test("projects without image assets still load unchanged", () => {
  installStorage(new Map([[PROJECT_STORAGE_KEY, JSON.stringify(defaultProject)]]));
  const loaded = loadProject();
  assert.equal(loaded.status, "valid");
  assert.deepEqual(loaded.config.assets, []);
  assert.deepEqual(loaded.config.gallery, { enabled: false, items: [] });
  assert.equal(loaded.config.hero.headline, defaultProject.hero.headline);
});
