import assert from "node:assert/strict";
import { test } from "node:test";
import JSZip from "jszip";

const [{ defaultProject }, { generateHtml }, { generateCss }, { generateJavaScript }, { sanitizeFilename, isAllowedUrl }, { generateWebsiteZip }, { projectConfigSchema }] = await Promise.all([
  import("../../data/default-project.ts"),
  import("./html-generator.ts"),
  import("./css-generator.ts"),
  import("./js-generator.ts"),
  import("./escape.ts"),
  import("./zip-generator.ts"),
  import("../../config/project-schema.ts"),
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
