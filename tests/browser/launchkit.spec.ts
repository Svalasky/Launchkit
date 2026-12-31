import { expect, test } from "@playwright/test";
import JSZip from "jszip";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const panels = ["General", "Hero", "Features", "Social Proof", "Pricing", "Testimonials", "FAQ", "Theme"];

test.beforeEach(async ({ page }) => {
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
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("northstar-product-launch.zip");
  await expect(page.locator(".export-feedback")).toContainText("Downloaded");
});

test("all templates export from the browser", async ({ page }) => {
  await page.getByRole("button", { name: "General", exact: true }).click();
  for (const template of ["minimalist", "modern-saas", "creative-studio"]) {
    await page.locator(`[data-template="${template}"]`).click();
    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: /Export|Exported/, exact: true }).click();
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
      await page.getByRole("button", { name: /Export|Exported/, exact: true }).click();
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
