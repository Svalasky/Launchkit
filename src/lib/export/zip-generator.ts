import JSZip from "jszip";
import type { ProjectConfig } from "../../types/project-config.ts";
import { projectConfigSchema } from "../../config/project-schema.ts";
import { sanitizeFilename } from "./escape.ts";
import { generateCss } from "./css-generator.ts";
import { generateHtml } from "./html-generator.ts";
import { generateJavaScript } from "./js-generator.ts";

export interface GeneratedWebsite {
  filename: string;
  bytes: Uint8Array;
  files: Record<string, string>;
}

export async function generateWebsiteZip(config: ProjectConfig): Promise<GeneratedWebsite> {
  const validation = projectConfigSchema.safeParse(config);
  if (!validation.success) {
    const issue = validation.error.issues[0];
    throw new Error(`${issue.path.join(".") || "Project"}: ${issue.message}`);
  }

  const safeConfig = validation.data;
  const files = {
    "index.html": generateHtml(safeConfig),
    "css/style.css": generateCss(safeConfig),
    "js/script.js": generateJavaScript(),
    "README.txt": "LAUNCHKIT static website\n\nExtract the ZIP and open index.html locally to preview. Upload the extracted files to a static hosting provider to publish. Replace external image URLs if needed. Edit HTML and CSS directly for advanced customization.\n\nThis website has no LAUNCHKIT runtime dependency. Typography uses the selected font with system fallbacks.\n",
  };

  const zip = new JSZip();
  const root = zip.folder("launchkit-website");
  if (!root) throw new Error("Could not create website folder in ZIP.");
  for (const [path, content] of Object.entries(files)) root.file(path, content);
  const bytes = await zip.generateAsync({ type: "uint8array", compression: "DEFLATE", compressionOptions: { level: 6 } });
  return { filename: `${sanitizeFilename(safeConfig.projectName)}.zip`, bytes, files };
}

export function downloadWebsiteZip(website: GeneratedWebsite): void {
  const blob = new Blob([new Uint8Array(website.bytes)], { type: "application/zip" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = website.filename;
  anchor.click();
  URL.revokeObjectURL(url);
}
