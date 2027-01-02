import assert from "node:assert/strict";
import { test } from "node:test";
import JSZip from "jszip";

const [{ defaultProject }, { generateHtml }, { generateCss }, { generateJavaScript }, { sanitizeFilename, isAllowedUrl }, { generateWebsiteZip }, { projectConfigSchema }, { generateProjectJson, sanitizeProjectFilename }, { validateImageFile, decodePortableImageAsset }] = await Promise.all([
  import("../../data/default-project.ts"),
  import("./html-generator.ts"),
  import("./css-generator.ts"),
  import("./js-generator.ts"),
  import("./escape.ts"),
  import("./zip-generator.ts"),
  import("../../config/project-schema.ts"),
  import("./project-json-generator.ts"),
  import("../storage/asset-storage.ts"),
]);

test("HTML generation escapes content and includes semantic sections", () => {
  const project = structuredClone(defaultProject);
  project.hero.headline = "Plan <bold> safely & clearly";
  project.hero.description = "A complete launch page";
  const html = generateHtml(project);
  assert.match(html, /<!doctype html>/i);
  assert.match(html, /<main class="site site-minimal"/);
  assert.match(html, /Plan &lt;bold&gt; safely &amp; clearly/);
  assert.match(html, /name="description"/);
  assert.match(html, /css\/style\.css/);
  assert.match(html, /js\/script\.js/);
  assert.match(html, /Focus without friction/);
  assert.doesNotMatch(html, /fricwtion/i);
  assert.match(html, new RegExp(`© ${new Date().getFullYear()} Northstar`));
  for (const item of [...project.features, ...project.pricing, ...project.testimonials, ...project.faqs]) {
    const value = "content" in item ? item.content : item.title ?? item.question ?? item.name;
    assert.ok(html.includes(value));
  }
});

test("CSS reflects theme and keeps three layout systems distinct", () => {
  const project = structuredClone(defaultProject);
  project.theme.primary = "#123456";
  project.theme.buttonStyle = "outline";
  project.theme.radius = 11;
  project.theme.sectionSpacing = 88;
  const css = generateCss(project);
  assert.match(css, /--site-primary:#123456/);
  assert.match(css, /--button-bg:transparent/);
  assert.match(css, /--site-radius:11px/);
  assert.match(css, /--site-space:88px/);
  assert.match(css, /\.site-minimal/);
  assert.match(css, /\.site-saas/);
  assert.match(css, /\.site-studio/);
  assert.match(css, /@media\(max-width:800px\)/);
  assert.match(css, /@media\(max-width:420px\)/);
  assert.match(css, /@media\(prefers-reduced-motion:reduce\)/);
});

test("JavaScript contains only local navigation and safe anchor interactions", () => {
  const script = generateJavaScript();
  assert.match(script, /aria-expanded/);
  assert.match(script, /scrollIntoView/);
  assert.match(script, /prefers-reduced-motion/);
  assert.match(script, /classList\.remove\('is-open'\)/);
  assert.doesNotMatch(script, /eval\(|new Function|<script/i);
});

test("HTML anchor targets and asset references resolve", () => {
  const html = generateHtml(defaultProject);
  const ids = new Set([...html.matchAll(/\sid="([^\"]+)"/g)].map((match) => match[1]));
  const hrefs = [...html.matchAll(/\shref="(#[-\w]+)"/g)].map((match) => match[1].slice(1));
  assert.deepEqual([...new Set(hrefs)].filter((id) => !ids.has(id)), []);
  assert.equal((html.match(/href="css\/style\.css"/g) ?? []).length, 1);
  assert.equal((html.match(/src="js\/script\.js"/g) ?? []).length, 1);
  assert.ok(ids.has("top"));
  assert.ok(ids.has("features"));
  assert.ok(ids.has("pricing"));
  assert.ok(ids.has("faq"));
  assert.ok(ids.has("contact"));
});

test("filename and URL validation reject unsafe values", () => {
  assert.equal(sanitizeFilename("My Project / Launch!"), "my-project-launch");
  assert.equal(sanitizeFilename("../"), "launchkit-website");
  assert.equal(isAllowedUrl("https://example.com"), true);
  assert.equal(isAllowedUrl("#pricing"), true);
  assert.equal(isAllowedUrl("javascript:alert(1)"), false);
  assert.equal(isAllowedUrl("data:text/html,hi"), false);
});

test("all templates export complete relative-path website ZIPs", async () => {
  for (const template of ["minimalist", "modern-saas", "creative-studio"]) {
    const project = structuredClone(defaultProject);
    project.template = template;
    const website = await generateWebsiteZip(project);
    const zip = await JSZip.loadAsync(website.bytes);
    assert.equal(website.filename, "northstar-product-launch.zip");
    assert.ok(zip.file("launchkit-website/index.html"));
    assert.ok(zip.file("launchkit-website/css/style.css"));
    assert.ok(zip.file("launchkit-website/js/script.js"));
    assert.ok(zip.file("launchkit-website/README.txt"));
    const html = await zip.file("launchkit-website/index.html").async("string");
    assert.match(html, new RegExp(`site-${template === "modern-saas" ? "saas" : template === "creative-studio" ? "studio" : "minimal"}`));
    assert.match(html, /href="css\/style\.css"/);
    assert.match(html, /src="js\/script\.js"/);
  }
});

test("invalid configuration fails before ZIP creation", async () => {
  const invalid = structuredClone(defaultProject);
  invalid.hero.primaryCta.url = "javascript:alert(1)";
  assert.equal(projectConfigSchema.safeParse(invalid).success, false);
  await assert.rejects(() => generateWebsiteZip(invalid), /hero\.primaryCta\.url/);
});

test("project JSON round-trips all templates, content, theme, IDs, and optional fields", async () => {
  for (const template of ["minimalist", "modern-saas", "creative-studio"]) {
    const project = structuredClone(defaultProject);
    project.template = template;
    project.projectName = "Client Launch / 2027";
    project.theme.primary = "#123456";
    project.hero.headline = "Custom <launch> headline";
    delete project.hero.secondaryCta;
    project.brand.logoUrl = "https://example.com/logo.svg";
    project.features.push({ id: "feature-custom", title: "Custom item", description: "Preserved item", icon: "spark" });
    const before = structuredClone(project);
    const generated = await generateProjectJson(project, new Map());
    const parsed = JSON.parse(generated.content);
    assert.equal(generated.filename, "client-launch-2027-project.json");
    const normalizedProject = JSON.parse(JSON.stringify(project));
    assert.deepEqual(parsed, normalizedProject);
    assert.deepEqual(project, before);
    assert.equal(parsed.template, template);
    assert.equal(parsed.theme.primary, "#123456");
    assert.equal(parsed.hero.headline, "Custom <launch> headline");
    assert.equal(parsed.hero.secondaryCta, undefined);
    assert.equal(parsed.features.at(-1).id, "feature-custom");
    assert.equal(parsed.pricing[0].highlighted, defaultProject.pricing[0].highlighted);
    assert.equal(projectConfigSchema.safeParse(parsed).success, true);
    assert.match(generated.content, /\n  "schemaVersion":/);
    assert.equal(Object.hasOwn(parsed, "activePanel"), false);
  }
});

test("gallery and hero ordering remain stable in project configuration", async () => {
  const project = structuredClone(defaultProject);
  project.assets = [
    { id: "asset-a", filename: "a.png", mimeType: "image/png", size: 1, kind: "gallery", width: 2, height: 2 },
    { id: "asset-b", filename: "b.png", mimeType: "image/png", size: 1, kind: "gallery", width: 2, height: 2 },
  ];
  project.hero.imageAssetIds = ["asset-b", "asset-a"];
  project.gallery = { enabled: true, items: [{ id: "item-b", assetId: "asset-b" }, { id: "item-a", assetId: "asset-a" }] };
  const map = new Map(project.assets.map((asset) => [asset.id, new Blob([new Uint8Array([asset.id === "asset-a" ? 1 : 2])], { type: asset.mimeType })]));
  const parsed = JSON.parse((await generateProjectJson(project, map)).content);
  assert.deepEqual(parsed.hero.imageAssetIds, ["asset-b", "asset-a"]);
  assert.deepEqual(parsed.gallery.items.map((item) => item.id), ["item-b", "item-a"]);
});

test("portable JSON embeds actual image bytes and rejects missing image data", async () => {
  const project = structuredClone(defaultProject);
  const blob = new Blob([new Uint8Array([10, 20, 30])], { type: "image/png" });
  const asset = { id: "portable-asset", filename: "photo.png", mimeType: "image/png", size: blob.size, kind: "gallery", width: 4, height: 3 };
  project.assets = [asset];
  project.gallery.items = [{ id: "gallery-item", assetId: asset.id }];
  const result = await generateProjectJson(project, new Map([[asset.id, blob]]));
  const parsed = JSON.parse(result.content);
  assert.equal(atob(parsed.assets[0].data), String.fromCharCode(10, 20, 30));
  assert.deepEqual([...new Uint8Array(await decodePortableImageAsset(parsed.assets[0]).arrayBuffer())], [10, 20, 30]);
  assert.throws(() => decodePortableImageAsset({ ...parsed.assets[0], data: "%%%" }), /invalid base64/);
  assert.throws(() => decodePortableImageAsset({ ...parsed.assets[0], data: "AQ==" }), /does not match declared size/);
  const reconstructed = structuredClone(parsed);
  reconstructed.assets.forEach((asset) => { delete asset.data; });
  assert.equal(projectConfigSchema.safeParse(reconstructed).success, true);
  assert.equal(parsed.gallery.items[0].assetId, asset.id);
  await assert.rejects(() => generateProjectJson(project, new Map()), /asset photo\.png is missing/);
});

test("project JSON rejects invalid configuration and sanitizes empty or unsafe names", async () => {
  const invalid = structuredClone(defaultProject);
  invalid.theme.primary = "not-a-color";
  await assert.rejects(() => generateProjectJson(invalid, new Map()), /theme\.primary/);
  assert.equal(sanitizeProjectFilename(" / "), "launchkit-project.json");
  assert.equal(sanitizeProjectFilename("Client / Launch!"), "client-launch-project.json");
  assert.match(sanitizeProjectFilename("A".repeat(100)), /^a{1,56}-project\.json$/);
});

test("image uploads validate supported MIME types and per-file size", () => {
  assert.equal(validateImageFile({ name: "sample.webp", type: "image/webp", size: 1024 }), undefined);
  assert.match(validateImageFile({ name: "sample.gif", type: "image/gif", size: 1024 }), /JPEG, PNG, or WebP/);
  assert.match(validateImageFile({ name: "sample.png", type: "image/png", size: 5 * 1024 * 1024 + 1 }), /5 MB/);
});

test("ZIP export bundles image bytes with relative local paths", async () => {
  const project = structuredClone(defaultProject);
  const bytes = new Uint8Array([1, 2, 3]);
  const blob = new Blob([bytes], { type: "image/png" });
  const asset = { id: "hero-image", filename: "hero.png", mimeType: "image/png", size: blob.size, kind: "hero", width: 10, height: 8 };
  project.assets = [asset];
  project.hero.imageAssetIds = [asset.id];
  project.gallery.enabled = true;
  project.gallery.items = [{ id: "gallery-one", assetId: asset.id, title: "Hero", caption: "Caption" }];
  const website = await generateWebsiteZip(project, new Map([[asset.id, blob]]));
  const zip = await JSZip.loadAsync(website.bytes);
  assert.deepEqual([...await zip.file("launchkit-website/assets/hero-image.png").async("uint8array")], [...bytes]);
  const html = await zip.file("launchkit-website/index.html").async("string");
  assert.match(html, /assets\/hero-image\.png/);
  assert.match(html, /data-carousel/);
  assert.match(html, /Hero/);
  assert.doesNotMatch(html, /blob:|indexedDB|asset:hero-image/);
  const assetReferences = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((match) => match[1]).filter((path) => path.startsWith("assets/"));
  for (const reference of assetReferences) assert.ok(zip.file(`launchkit-website/${reference}`), `Missing ZIP asset ${reference}`);
  for (const path of ["css/style.css", "js/script.js", "README.txt"]) assert.ok(zip.file(`launchkit-website/${path}`));
  await assert.rejects(() => generateWebsiteZip(project), /asset hero\.png is missing/);
});
