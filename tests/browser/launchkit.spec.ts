import { expect, test } from "@playwright/test";
import JSZip from "jszip";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const panels = ["General", "Hero", "Features", "Social Proof", "Pricing", "Testimonials", "FAQ", "Gallery", "Theme"];

test.beforeEach(async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test("all editor panels open and preview stays contained", async ({ page }) => {
  for (const panel of panels) {
    await page.getByRole("button", { name: panel, exact: true }).click();
    await expect(page.locator(".sidebar-panel")).toBeVisible();
  }
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  expect(overflow).toBe(false);
});

test("sidebar and preview scroll independently", async ({ page }) => {
  await page.getByRole("button", { name: "Features", exact: true }).click();
  const sidebar = page.locator(".sidebar-content");
  const preview = page.locator(".preview-workspace");
  await expect.poll(() => sidebar.evaluate((element) => element.scrollHeight > element.clientHeight)).toBe(true);
  await expect.poll(() => preview.evaluate((element) => element.scrollHeight > element.clientHeight)).toBe(true);

  const previewTop = await preview.evaluate((element) => element.scrollTop);
  await sidebar.evaluate((element) => { element.scrollTop = element.scrollHeight; });
  await expect.poll(() => sidebar.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
  expect(await preview.evaluate((element) => element.scrollTop)).toBe(previewTop);
  await expect(page.getByRole("button", { name: "Add feature" })).toBeInViewport();

  const sidebarTop = await sidebar.evaluate((element) => element.scrollTop);
  await preview.evaluate((element) => { element.scrollTop = element.scrollHeight; });
  await expect.poll(() => preview.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
  expect(await sidebar.evaluate((element) => element.scrollTop)).toBe(sidebarTop);
  const footerReached = await preview.evaluate((element) => {
    const footer = element.querySelector(".template-footer")!.getBoundingClientRect();
    const viewport = element.getBoundingClientRect();
    return footer.bottom <= viewport.bottom + 1 && footer.bottom > viewport.top;
  });
  expect(footerReached).toBe(true);
});

test("hero edit updates live preview and autosaves", async ({ page }) => {
  await page.getByRole("button", { name: "Hero", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Hero", exact: true })).toBeVisible();
  const headline = page.getByLabel("Headline");
  await headline.fill("Browser tested headline");
  await expect(page.locator(".preview-viewport")).toContainText("Browser tested headline");
  await expect(page.locator(".save-status")).toContainText("Saved", { timeout: 2_000 });
  await page.reload();
  await page.getByRole("button", { name: "Hero", exact: true }).click();
  await expect(page.getByLabel("Headline")).toHaveValue("Browser tested headline");
});

test("features add and remove work", async ({ page }) => {
  await page.getByRole("button", { name: "Features", exact: true }).click();
  const initial = await page.locator(".editor-item-group").count();
  await page.getByRole("button", { name: "Add feature" }).click();
  await expect(page.locator(".editor-item-group")).toHaveCount(initial + 1);
  await page.locator(".editor-item-group").last().getByRole("button", { name: "Remove", exact: true }).click();
  await expect(page.locator(".editor-item-group")).toHaveCount(initial);
});

test("template switching preserves edited content", async ({ page }) => {
  await page.getByRole("button", { name: "Hero", exact: true }).click();
  await page.getByLabel("Headline").fill("Preserved content");
  await page.getByRole("button", { name: "Theme", exact: true }).click();
  await page.getByLabel("Primary hex value").fill("#123456");
  await page.getByRole("button", { name: "General", exact: true }).click();
  await page.getByRole("button", { name: /Modern SaaS/ }).click();
  await expect(page.locator(".preview-viewport")).toContainText("Preserved content");
  await expect(page.locator(".site-saas")).toHaveCSS("--site-primary", "#123456");
  await page.getByRole("button", { name: /Creative Studio/ }).click();
  await expect(page.locator(".preview-viewport")).toContainText("Preserved content");
  await expect(page.locator(".site-studio")).toHaveCSS("--site-primary", "#123456");
});

test("template cards discover, select, and persist", async ({ page }) => {
  await page.getByRole("button", { name: "General", exact: true }).click();
  const cards = page.locator(".template-card");
  await expect(cards).toHaveCount(3);
  for (const template of ["Minimalist", "Modern SaaS", "Creative Studio"]) {
    await expect(page.getByRole("button", { name: new RegExp(template) })).toBeVisible();
    await page.getByRole("button", { name: new RegExp(template) }).click();
    await expect(page.locator(".template-card.is-selected")).toContainText(template);
    await expect(page.locator(".preview-viewport")).toBeVisible();
  }
  await expect(page.locator('[data-template="minimalist"]')).toContainText("Clean, elegant, and focused.");
  await expect(page.locator('[data-template="modern-saas"]')).toContainText("Professional and conversion-focused.");
  await expect(page.locator('[data-template="creative-studio"]')).toContainText("Bold, expressive, and editorial.");
  const saasCard = page.locator('[data-template="modern-saas"]');
  await saasCard.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".site-saas")).toBeVisible();
  await expect(page.locator(".save-status")).toContainText("Saved", { timeout: 2_000 });
  await page.reload();
  await page.getByRole("button", { name: "General", exact: true }).click();
  await expect(page.locator(".template-card.is-selected")).toContainText("Modern SaaS");
});

test("viewport controls expose required sizes", async ({ page }) => {
  for (const [label, width] of [["Desktop", "1440"], ["Tablet", "768"], ["Mobile", "375"]]) {
    await page.getByRole("button", { name: `${label} preview`, exact: true }).click();
    await expect(page.locator(".preview-meta")).toContainText(`${width}px`);
  }
});

test("reset restores default project", async ({ page }) => {
  await page.getByRole("button", { name: "General", exact: true }).click();
  await page.getByLabel("Project name").fill("Changed project");
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Reset project" }).click();
  await expect(page.getByLabel("Project name")).toHaveValue("Northstar — Product launch");
});

test("export control reports download", async ({ page }) => {
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export", exact: true }).click();
  await page.getByRole("menuitem", { name: /Static Website ZIP/ }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("northstar-product-launch.zip");
  await expect(page.locator(".export-feedback")).toContainText("Downloaded");
});

test("project JSON export downloads current validated configuration", async ({ page }, testInfo) => {
  await page.getByRole("button", { name: "General", exact: true }).click();
  await page.getByLabel("Project name").fill("Client Launch!");
  await page.locator('[data-template="creative-studio"]').click();
  await page.getByRole("button", { name: "Theme", exact: true }).click();
  await page.getByLabel("Primary hex value").fill("#123456");
  await page.getByRole("button", { name: "Hero", exact: true }).click();
  await page.getByLabel("Headline").fill("JSON custom content");
  await expect(page.locator(".save-status")).toContainText("Saved", { timeout: 2_000 });

  await page.getByRole("button", { name: /Export/ }).click();
  await expect(page.getByRole("menuitem", { name: /Project Configuration JSON/ })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("export-options.png"), animations: "disabled" });
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("menuitem", { name: /Project Configuration JSON/ }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("client-launch-project.json");
  const stream = await download.createReadStream();
  expect(stream).not.toBeNull();
  const chunks: Buffer[] = [];
  for await (const chunk of stream!) chunks.push(Buffer.from(chunk));
  const project = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  expect(project.template).toBe("creative-studio");
  expect(project.hero.headline).toBe("JSON custom content");
  expect(project.theme.primary).toBe("#123456");
  expect(project.features[0].id).toBeTruthy();
  expect(project).not.toHaveProperty("activePanel");
  await expect(page.locator(".export-feedback")).toContainText("client-launch-project.json");
});

test("gallery image upload persists, previews, and supports carousel navigation", async ({ page }) => {
  await page.getByRole("button", { name: "Gallery", exact: true }).click();
  await page.getByLabel("Enable gallery").check();
  const tinyPng = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/n0sAAAAASUVORK5CYII=", "base64");
  await page.locator('.image-upload input[type="file"]').setInputFiles([
    { name: "first.png", mimeType: "image/png", buffer: tinyPng },
    { name: "second.png", mimeType: "image/png", buffer: tinyPng },
  ]);
  await expect(page.locator(".image-upload-previews figure")).toHaveCount(2);
  await expect(page.locator(".preview-viewport .template-carousel")).toBeVisible();
  await page.getByRole("button", { name: "Next image" }).click();
  await expect(page.locator('.template-carousel button[aria-current="true"]')).toHaveAttribute("aria-label", "Show image 2");
  await expect(page.locator(".save-status")).toContainText("Saved", { timeout: 5_000 });
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("launchkit:project:v1") ?? "{}"));
  expect(saved.assets.map((asset: { id: string }) => asset.id)).toEqual(expect.arrayContaining(saved.gallery.items.map((item: { assetId: string }) => item.assetId)));
  const blobs = await page.evaluate(async (ids: string[]) => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => { const request = indexedDB.open("launchkit-assets", 1); request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error); });
    try { return await Promise.all(ids.map((id) => new Promise<{ id: string; exists: boolean }>((resolve, reject) => { const request = db.transaction("assets", "readonly").objectStore("assets").get(id); request.onsuccess = () => resolve({ id, exists: request.result?.blob instanceof Blob }); request.onerror = () => reject(request.error); }))); }
    finally { db.close(); }
  }, saved.assets.map((asset: { id: string }) => asset.id));
  expect(blobs.every((entry: { exists: boolean }) => entry.exists)).toBe(true);
  await expect(page.locator(".save-status")).toContainText("Saved", { timeout: 5_000 });
  await page.reload();
  await page.getByRole("button", { name: "Gallery", exact: true }).click();
  await expect(page.locator(".image-upload-previews figure")).toHaveCount(2);
  await expect(page.locator(".preview-viewport .template-carousel")).toBeVisible();
  const indexedDbImageCount = await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => { const request = indexedDB.open("launchkit-assets", 1); request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error); });
    try { return await new Promise<number>((resolve, reject) => { const request = db.transaction("assets", "readonly").objectStore("assets").count(); request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error); }); }
    finally { db.close(); }
  });
  expect(indexedDbImageCount).toBe(2);
  await page.getByRole("button", { name: "Remove first.png" }).click();
  await expect(page.locator(".image-upload-previews figure")).toHaveCount(1);
  await expect(page.locator(".save-status")).toContainText("Saved", { timeout: 5_000 });
  const remainingAssetCount = await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => { const request = indexedDB.open("launchkit-assets", 1); request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error); });
    try { return await new Promise<number>((resolve, reject) => { const request = db.transaction("assets", "readonly").objectStore("assets").count(); request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error); }); }
    finally { db.close(); }
  });
  expect(remainingAssetCount).toBe(1);
  await page.getByRole("button", { name: "Hero", exact: true }).click();
  await page.getByLabel("Hero images").setInputFiles({ name: "replacement.png", mimeType: "image/png", buffer: tinyPng });
  await expect(page.locator(".image-upload-previews figure")).toHaveCount(1);
  await expect(page.locator(".image-upload-previews figure figcaption")).toContainText("replacement.png");
  await expect(page.locator(".save-status")).toContainText("Saved", { timeout: 5_000 });
  const replacedAssetCount = await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => { const request = indexedDB.open("launchkit-assets", 1); request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error); });
    try { return await new Promise<number>((resolve, reject) => { const request = db.transaction("assets", "readonly").objectStore("assets").count(); request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error); }); }
    finally { db.close(); }
  });
  expect(replacedAssetCount).toBe(2);
});

test("replacing logo and hero images keeps metadata, blobs, persistence, and exports aligned", async ({ page }) => {
  const imageA = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/n0sAAAAASUVORK5CYII=", "base64");
  const imageB = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADUlEQVR4nGP4z8AAAAMBAQDJ/pLvAAAAAElFTkSuQmCC", "base64");
  const replaceAndVerify = async (label: string, first: string, second: string) => {
    const input = page.getByLabel(label);
    await input.setInputFiles({ name: first, mimeType: "image/png", buffer: imageA });
    await expect(page.getByRole("button", { name: `Remove ${first}` })).toBeVisible();
    await expect(page.locator(".save-status")).toContainText("Saved", { timeout: 5_000 });
    const before = await page.evaluate(() => JSON.parse(localStorage.getItem("launchkit:project:v1") ?? "{}"));
    const oldAsset = before.assets.find((asset: { filename: string }) => asset.filename === first);
    await page.getByLabel(`Replace ${first}`).setInputFiles({ name: second, mimeType: "image/png", buffer: imageB });
    await expect(page.getByRole("button", { name: `Remove ${second}` })).toBeVisible();
    await expect(page.locator(".save-status")).toContainText("Saved", { timeout: 5_000 });
    const after = await page.evaluate(async () => {
      const config = JSON.parse(localStorage.getItem("launchkit:project:v1") ?? "{}");
      const db = await new Promise<IDBDatabase>((resolve, reject) => { const request = indexedDB.open("launchkit-assets", 1); request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error); });
      try {
        const records = await Promise.all(config.assets.map((asset: { id: string; filename: string; size: number }) => new Promise<{ id: string; filename: string; size: number; blobSize?: number }>((resolve, reject) => {
          const request = db.transaction("assets", "readonly").objectStore("assets").get(asset.id);
          request.onsuccess = () => resolve({ ...asset, blobSize: request.result?.blob?.size });
          request.onerror = () => reject(request.error);
        })));
        const count = await new Promise<number>((resolve, reject) => { const request = db.transaction("assets", "readonly").objectStore("assets").count(); request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error); });
        return { config, records, count };
      } finally { db.close(); }
    });
    expect(after.config.assets.some((asset: { id: string }) => asset.id === oldAsset.id)).toBe(false);
    expect(after.records).toHaveLength(after.config.assets.length);
    const replacement = after.records.find((asset: { filename: string }) => asset.filename === second);
    expect(replacement).toMatchObject({ size: imageB.length, blobSize: imageB.length });
    expect(after.count).toBe(after.config.assets.length);
    await page.reload();
    await page.getByRole("button", { name: label === "Brand logo image" ? "General" : "Hero", exact: true }).click();
    await expect(page.getByRole("button", { name: `Remove ${second}` })).toBeVisible();
    await page.getByRole("button", { name: "Export", exact: true }).click();
    const zipPromise = page.waitForEvent("download");
    await page.getByRole("menuitem", { name: /Static Website ZIP/ }).click();
    const zipDownload = await zipPromise;
    const zipStream = await zipDownload.createReadStream();
    const chunks: Buffer[] = [];
    for await (const chunk of zipStream!) chunks.push(Buffer.from(chunk));
    const zip = await JSZip.loadAsync(Buffer.concat(chunks));
    const imageEntry = Object.values(zip.files).find((entry) => entry.name.endsWith(".png") && entry.name.includes("/assets/"));
    expect(imageEntry).toBeTruthy();
    expect(Buffer.from(await imageEntry!.async("nodebuffer"))).toEqual(imageB);
    await page.reload();
    await page.getByRole("button", { name: "Export", exact: true }).click();
    const jsonPromise = page.waitForEvent("download");
    await page.getByRole("menuitem", { name: /Project Configuration JSON/ }).click();
    const jsonDownload = await jsonPromise;
    const jsonStream = await jsonDownload.createReadStream();
    const jsonChunks: Buffer[] = [];
    for await (const chunk of jsonStream!) jsonChunks.push(Buffer.from(chunk));
    const project = JSON.parse(Buffer.concat(jsonChunks).toString("utf8"));
    const exportedReplacement = project.assets.find((asset: { filename: string }) => asset.filename === second);
    expect(exportedReplacement).toBeTruthy();
    expect(Buffer.from(exportedReplacement.data, "base64")).toEqual(imageB);
  };

  await page.getByRole("button", { name: "General", exact: true }).click();
  await replaceAndVerify("Brand logo image", "logo-a.png", "logo-b.png");
  await page.getByRole("button", { name: "Hero", exact: true }).click();
  await replaceAndVerify("Hero images", "hero-a.png", "hero-b.png");
});

test("rapid image replacements keep only latest logo and hero bytes", async ({ page }) => {
  const imageA = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/n0sAAAAASUVORK5CYII=", "base64");
  const imageB = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADUlEQVR4nGP4z8AAAAMBAQDJ/pLvAAAAAElFTkSuQmCC", "base64");
  const imageC = imageA;
  for (const [panel, label] of [["General", "Brand logo image"], ["Hero", "Hero images"]]) {
    await page.getByRole("button", { name: panel, exact: true }).click();
    const input = page.getByLabel(label);
    await input.setInputFiles({ name: `${panel}-a.png`, mimeType: "image/png", buffer: imageA });
    await expect(page.locator(".save-status")).toContainText("Saved", { timeout: 5_000 });
    await page.getByLabel(`Replace ${panel}-a.png`).setInputFiles({ name: `${panel}-b.png`, mimeType: "image/png", buffer: imageB });
    await page.getByLabel(`Replace ${panel}-b.png`).setInputFiles({ name: `${panel}-c.png`, mimeType: "image/png", buffer: imageC });
    await expect(page.getByRole("button", { name: `Remove ${panel}-c.png` })).toBeVisible();
    await expect(page.locator(".save-status")).toContainText("Saved", { timeout: 5_000 });
    const result = await page.evaluate(async () => {
      const config = JSON.parse(localStorage.getItem("launchkit:project:v1") ?? "{}");
      const db = await new Promise<IDBDatabase>((resolve, reject) => { const request = indexedDB.open("launchkit-assets", 1); request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error); });
      try {
        const records = await Promise.all(config.assets.map((asset: { id: string; filename: string; size: number }) => new Promise<{ filename: string; size: number; blobSize?: number }>((resolve, reject) => {
          const request = db.transaction("assets", "readonly").objectStore("assets").get(asset.id);
          request.onsuccess = () => resolve({ filename: asset.filename, size: asset.size, blobSize: request.result?.blob?.size });
          request.onerror = () => reject(request.error);
        })));
        const count = await new Promise<number>((resolve, reject) => { const request = db.transaction("assets", "readonly").objectStore("assets").count(); request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error); });
        return { records, count };
      } finally { db.close(); }
    });
    expect(result.records).toHaveLength(result.count);
    const replacement = result.records.find((asset: { filename: string }) => asset.filename === `${panel}-c.png`);
    expect(replacement).toMatchObject({ size: imageC.length, blobSize: imageC.length });
    expect(result.records.some((asset: { filename: string }) => asset.filename === `${panel}-a.png` || asset.filename === `${panel}-b.png`)).toBe(false);
    await page.reload();
  }
});

test("gallery image replacement preserves gallery reference and export bytes", async ({ page }) => {
  const imageA = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/n0sAAAAASUVORK5CYII=", "base64");
  const imageB = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADUlEQVR4nGP4z8AAAAMBAQDJ/pLvAAAAAElFTkSuQmCC", "base64");
  await page.getByRole("button", { name: "Gallery", exact: true }).click();
  await page.getByLabel("Enable gallery").check();
  await page.getByLabel("Gallery images").setInputFiles({ name: "gallery-a.png", mimeType: "image/png", buffer: imageA });
  await expect(page.locator(".save-status")).toContainText("Saved", { timeout: 5_000 });
  await page.getByLabel("Replace gallery-a.png").setInputFiles({ name: "gallery-b.png", mimeType: "image/png", buffer: imageB });
  await expect(page.getByRole("button", { name: "Remove gallery-b.png" })).toBeVisible();
  await expect(page.locator(".save-status")).toContainText("Saved", { timeout: 5_000 });
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("launchkit:project:v1") ?? "{}"));
  expect(saved.gallery.items).toHaveLength(1);
  expect(saved.gallery.items[0].assetId).toBe(saved.assets[0].id);
  expect(saved.assets[0].filename).toBe("gallery-b.png");
  await page.getByRole("button", { name: "Export", exact: true }).click();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("menuitem", { name: /Project Configuration JSON/ }).click();
  const download = await downloadPromise;
  const stream = await download.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream!) chunks.push(Buffer.from(chunk));
  const project = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  expect(Buffer.from(project.assets[0].data, "base64")).toEqual(imageB);
});

test("failed image blob and metadata writes keep previous image usable", async ({ page }) => {
  const imageA = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/n0sAAAAASUVORK5CYII=", "base64");
  const imageB = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADUlEQVR4nGP4z8AAAAMBAQDJ/pLvAAAAAElFTkSuQmCC", "base64");
  await page.getByRole("button", { name: "General", exact: true }).click();
  const input = page.getByLabel("Brand logo image");
  await input.setInputFiles({ name: "stable-logo.png", mimeType: "image/png", buffer: imageA });
  await expect(page.locator(".save-status")).toContainText("Saved", { timeout: 5_000 });

  await page.evaluate(() => {
    const prototype = IDBObjectStore.prototype;
    const original = prototype.put;
    prototype.put = function (value: unknown, key?: IDBValidKey) {
      if (value && typeof value === "object" && "blob" in value) {
        prototype.put = original;
        throw new Error("Simulated IndexedDB write failure.");
      }
      return original.call(this, value, key);
    };
  });
  await page.getByLabel("Replace stable-logo.png").setInputFiles({ name: "failed-logo.png", mimeType: "image/png", buffer: imageB });
  await expect(page.getByRole("button", { name: "Remove stable-logo.png" })).toBeVisible();
  await expect(page.locator(".image-upload-error")).toContainText("Simulated IndexedDB write failure.");
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key: string, value: string) {
      if (key === "launchkit:project:v1") {
        Storage.prototype.setItem = original;
        throw new Error("Simulated metadata write failure.");
      }
      return original.call(this, key, value);
    };
  });
  await page.getByLabel("Replace stable-logo.png").setInputFiles({ name: "failed-metadata.png", mimeType: "image/png", buffer: imageB });
  await expect(page.locator(".image-upload-error")).toContainText("Simulated metadata write failure.");
  const current = await page.evaluate(() => JSON.parse(localStorage.getItem("launchkit:project:v1") ?? "{}"));
  expect(current.assets.map((asset: { filename: string }) => asset.filename)).toContain("stable-logo.png");
});

test("all templates export from the browser", async ({ page }) => {
  await page.getByRole("button", { name: "General", exact: true }).click();
  for (const template of ["minimalist", "modern-saas", "creative-studio"]) {
    await page.locator(`[data-template="${template}"]`).click();
    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: /Export/ }).click();
    await page.getByRole("menuitem", { name: /Static Website ZIP/ }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe("northstar-product-launch.zip");
  }
});

test("template visual audit screenshots", async ({ page }, testInfo) => {
  const viewportLabel = testInfo.project.name === "desktop" ? "Desktop" : testInfo.project.name === "tablet" ? "Tablet" : "Mobile";
  const previewWidth = testInfo.project.name === "desktop" ? 1440 : testInfo.project.name === "tablet" ? 768 : 375;
  await page.getByRole("button", { name: `${viewportLabel} preview`, exact: true }).click();
  await page.getByRole("button", { name: "General", exact: true }).click();
  for (const template of ["minimalist", "modern-saas", "creative-studio"]) {
    await page.locator(`[data-template="${template}"]`).click();
    await expect(page.locator(`.preview-viewport .site-${template === "modern-saas" ? "saas" : template === "creative-studio" ? "studio" : "minimal"}`)).toBeVisible();
    await expect(page.locator(".preview-meta")).toContainText(`${previewWidth}px`);
    await page.screenshot({
      path: testInfo.outputPath(`visual-${template}-${testInfo.project.name}.png`),
      fullPage: true,
      animations: "disabled",
    });
  }
});

test("exported ZIP opens independently with CSS, JS, navigation, and no console errors", async ({ page, browser }) => {
  const tempDir = await mkdtemp(join(tmpdir(), "launchkit-export-"));
  try {
    await page.getByRole("button", { name: "General", exact: true }).click();
    for (const [template, rootName] of [["minimalist", "minimal"], ["modern-saas", "saas"], ["creative-studio", "studio"]]) {
      await page.locator(`[data-template="${template}"]`).click();
      const downloadPromise = page.waitForEvent("download");
      await page.getByRole("button", { name: /Export/ }).click();
      await page.getByRole("menuitem", { name: /Static Website ZIP/ }).click();
      const download = await downloadPromise;
      const archive = await download.createReadStream();
      expect(archive).not.toBeNull();
      const chunks: Buffer[] = [];
      for await (const chunk of archive!) chunks.push(Buffer.from(chunk));
      const zip = await JSZip.loadAsync(Buffer.concat(chunks));
      const html = await zip.file("launchkit-website/index.html")!.async("string");
      const css = await zip.file("launchkit-website/css/style.css")!.async("string");
      const js = await zip.file("launchkit-website/js/script.js")!.async("string");
      const extractedRoot = join(tempDir, rootName);
      await mkdir(join(extractedRoot, "css"), { recursive: true });
      await mkdir(join(extractedRoot, "js"), { recursive: true });
      await writeFile(join(extractedRoot, "index.html"), html);
      await writeFile(join(extractedRoot, "css", "style.css"), css);
      await writeFile(join(extractedRoot, "js", "script.js"), js);
      expect(html).toContain('href="css/style.css"');
      expect(html).toContain('src="js/script.js"');
      expect(css).toContain("prefers-reduced-motion");
      expect(js).toContain("aria-expanded");

      const exportedPage = await browser.newPage({ viewport: { width: 1440, height: 900 } });
      const errors: string[] = [];
      exportedPage.on("pageerror", (error) => errors.push(error.message));
      exportedPage.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      const response = await exportedPage.goto(`file:///${join(extractedRoot, "index.html").replaceAll("\\", "/")}`);
      expect(response?.ok()).toBeTruthy();
      await expect(exportedPage.locator(`.site-${rootName}`)).toBeVisible();
      expect(await exportedPage.locator("link[rel=stylesheet]").evaluate((link: HTMLLinkElement) => Boolean(link.sheet))).toBe(true);
      const mobileMenu = exportedPage.getByRole("button", { name: /Menu/ });
      await exportedPage.setViewportSize({ width: 375, height: 812 });
      await mobileMenu.click();
      await expect(mobileMenu).toHaveAttribute("aria-expanded", "true");
      await exportedPage.getByRole("navigation", { name: "Main navigation" }).locator('a[href="#features"]').click();
      await expect(exportedPage.locator("#features")).toBeInViewport();
      expect(errors).toEqual([]);
      await exportedPage.close();
    }
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});

test("editor controls expose labels and keyboard focus", async ({ page }) => {
  await page.getByRole("button", { name: "Hero", exact: true }).click();
  const headline = page.getByLabel("Headline");
  await page.keyboard.press("Tab");
  await expect(page.locator(":focus")).toBeVisible();
  await expect(headline).toHaveAccessibleName("Headline");
  await page.getByRole("button", { name: "Theme", exact: true }).click();
  await expect(page.getByLabel("Primary hex value")).toHaveAccessibleName("Primary hex value");
});

test("corrupted saved data enters recovery without overwriting it", async ({ page }) => {
  await page.evaluate(() => localStorage.setItem("launchkit:project:v1", "not-json"));
  await page.reload();
  await expect(page.locator(".save-status")).toContainText("Recovery needed");
  await expect(page.locator(".persistence-message")).toContainText("invalid JSON");
  expect(await page.evaluate(() => localStorage.getItem("launchkit:project:v1"))).toBe("not-json");
});

test("mobile layout has no horizontal overflow", async ({ page }) => {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  expect(overflow).toBe(false);
});

test("editor fields stay within sidebar and remain editable at all viewport sizes", async ({ page }, testInfo) => {
  const longValue = "A long editable value that must stay inside the sidebar width";
  const sizes = [
    { width: 1440, height: 900, name: "desktop" },
    { width: 768, height: 1024, name: "tablet" },
    { width: 375, height: 812, name: "mobile" },
  ];

  for (const size of sizes) {
    await page.setViewportSize({ width: size.width, height: size.height });
    for (const panel of ["General", "Hero", "Features", "Social Proof", "Pricing", "Testimonials", "FAQ", "Gallery", "Theme"]) {
      await page.getByRole("button", { name: panel, exact: true }).click();
      if (panel === "General") {
        const input = page.getByLabel("Brand name");
        await input.fill(longValue);
        await expect(input).toHaveValue(longValue);
      }
      if (panel === "Hero") {
        const input = page.getByLabel("Headline");
        await input.fill(longValue);
        await expect(input).toHaveValue(longValue);
      }
      if (panel === "Features") {
        const input = page.getByLabel("Title").first();
        await input.fill(longValue);
        await expect(input).toHaveValue(longValue);
      }
      const overflow = await page.evaluate(() => {
        const sidebar = document.querySelector(".sidebar-content")!;
        const bounds = sidebar.getBoundingClientRect();
        const controls = [...sidebar.querySelectorAll("input:not([type=file]), textarea, select, .editor-field, .editor-group-fields, .editor-item-group")];
        return controls.some((control) => {
          const rect = control.getBoundingClientRect();
          return rect.left < bounds.left - 1 || rect.right > bounds.right + 1;
        });
      });
      expect(overflow, `${panel} controls overflow sidebar at ${size.name}`).toBe(false);
    }
    await page.getByRole("button", { name: "Hero", exact: true }).click();
    await page.screenshot({ path: testInfo.outputPath(`editor-sidebar-${size.name}.png`), animations: "disabled" });
  }
});
