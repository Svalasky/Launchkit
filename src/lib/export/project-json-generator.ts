import type { ProjectConfig } from "../../types/project-config.ts";
import { projectConfigSchema } from "../../config/project-schema.ts";
import { portableProjectConfigSchema } from "../../config/project-schema.ts";
import { sanitizeFilename } from "./escape.ts";

export interface GeneratedProjectJson {
  filename: string;
  content: string;
}

export function sanitizeProjectFilename(projectName: string): string {
  const filename = sanitizeFilename(projectName);
  const safeBase = filename === "launchkit-website" ? "launchkit" : filename;
  return `${safeBase.slice(0, 56).replace(/-+$/g, "") || "launchkit"}-project.json`;
}

export function generateProjectJson(config: ProjectConfig, assets: ReadonlyMap<string, Blob>): Promise<GeneratedProjectJson> {
  return buildProjectJson(config, assets);
}

async function buildProjectJson(config: ProjectConfig, assets: ReadonlyMap<string, Blob>): Promise<GeneratedProjectJson> {
  const validation = projectConfigSchema.safeParse(config);
  if (!validation.success) {
    const issue = validation.error.issues[0];
    throw new Error(`${issue.path.join(".") || "Project"}: ${issue.message}`);
  }
  let encodedBytes = 0;
  const payload = { ...validation.data, assets: await Promise.all(validation.data.assets.map(async (asset) => {
    const blob = assets.get(asset.id);
    if (!blob) throw new Error(`Image asset ${asset.filename} is missing. Replace it before export.`);
    if (blob.size !== asset.size || blob.type !== asset.mimeType) throw new Error(`Image asset ${asset.filename} failed integrity validation.`);
    const bytes = new Uint8Array(await blob.arrayBuffer());
    encodedBytes += bytes.byteLength;
    if (encodedBytes > 25 * 1024 * 1024) throw new Error("Project images exceed the 25 MB total limit.");
    let binary = "";
    for (let offset = 0; offset < bytes.length; offset += 0x8000) binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
    return { ...asset, data: btoa(binary) };
  })) };
  const portableValidation = portableProjectConfigSchema.safeParse(payload);
  if (!portableValidation.success) throw new Error("Project image data failed portability validation.");
  return { filename: sanitizeProjectFilename(validation.data.projectName), content: `${JSON.stringify(portableValidation.data, null, 2)}\n` };
}

export function downloadProjectJson(project: GeneratedProjectJson): void {
  const blob = new Blob([project.content], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = project.filename;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}
