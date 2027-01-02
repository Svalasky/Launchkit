"use client";

import { useEffect, useId, useState } from "react";
import { ACCEPTED_IMAGE_TYPES, getImageAssetBlob, removeImageAsset, saveImageAsset, validateImageFile } from "@/lib/storage/asset-storage";
import { MAX_PROJECT_ASSET_BYTES } from "@/config/project-schema";
import { useProjectStore } from "@/store/project-store";
import type { ImageAssetKind, ImageAssetRef } from "@/types/project-config";

export function ImageUpload({ label, kind, assetId, onChange, multiple = false }: { label: string; kind: ImageAssetKind; assetId?: string; onChange: (ids: string[]) => void; multiple?: boolean }) {
  const inputId = useId();
  const config = useProjectStore((state) => state.config);
  const addAsset = useProjectStore((state) => state.addImageAsset);
  const removeAsset = useProjectStore((state) => state.removeImageAsset);
  const [urls, setUrls] = useState<string[]>([]);
  const [error, setError] = useState("");
  const ids = multiple ? (assetId ? assetId.split(",").filter(Boolean) : []) : assetId ? [assetId] : [];
  const assets = ids.map((id) => config.assets.find((asset) => asset.id === id)).filter((asset): asset is ImageAssetRef => Boolean(asset));
  const assetKey = assets.map((asset) => asset.id).join("|");

  useEffect(() => {
    let active = true;
    const created: string[] = [];
    void Promise.all(assetKey.split("|").filter(Boolean).map(async (id) => {
      const blob = await getImageAssetBlob(id).catch(() => undefined);
      if (blob) created.push(URL.createObjectURL(blob));
    })).then(() => { if (active) setUrls(created); else created.forEach(URL.revokeObjectURL); });
    return () => { active = false; created.forEach(URL.revokeObjectURL); };
  }, [assetKey]);
  useEffect(() => () => { urls.forEach((url) => URL.revokeObjectURL(url)); }, [urls]);

  async function handleFiles(files: FileList | null) {
    if (!files?.length) return;
    setError("");
    const selected = multiple ? [...files] : [files[0]];
    const currentTotal = config.assets.reduce((total, asset) => total + asset.size, 0);
    const oldBytes = multiple ? 0 : assets.reduce((total, asset) => total + asset.size, 0);
    let total = currentTotal - oldBytes;
    const added: string[] = [];
    for (const file of selected) {
      const issue = validateImageFile(file);
      if (issue) { setError(issue); break; }
      total += file.size;
      if (total > MAX_PROJECT_ASSET_BYTES) { setError("Project images cannot exceed 25 MB total."); break; }
      let dimensions: { width: number; height: number };
      try { dimensions = await readDimensions(file); }
      catch (readError) { setError(readError instanceof Error ? readError.message : "Selected file is not a readable image."); break; }
      const existing = !multiple ? assets[0] : undefined;
      const id = existing?.id ?? crypto.randomUUID();
      const asset: ImageAssetRef = { id, filename: file.name, mimeType: file.type as ImageAssetRef["mimeType"], size: file.size, kind, width: dimensions.width, height: dimensions.height };
      try {
        await saveImageAsset(asset, file);
        if (existing) useProjectStore.getState().updateImageAsset(asset);
        else addAsset(asset);
        added.push(id);
      } catch (storageError) {
        setError(storageError instanceof Error ? storageError.message : "Image could not be saved in browser storage.");
        break;
      }
    }
    if (added.length) {
      onChange(multiple ? [...ids, ...added] : [added[0]]);
    }
  }

  async function remove(id: string) {
    await removeImageAsset(id).catch(() => undefined);
    removeAsset(id);
    onChange(ids.filter((item) => item !== id));
  }

  return <div className="image-upload">
    <label className="image-upload-label" htmlFor={inputId}>{label}</label>
    <input id={inputId} accept={ACCEPTED_IMAGE_TYPES.join(",")} type="file" multiple={multiple} onChange={(event) => { void handleFiles(event.target.files); event.currentTarget.value = ""; }} />
    {assets.length === 0 && <p className="image-upload-empty">No image selected. JPEG, PNG, or WebP; up to 5 MB each.</p>}
    <div className="image-upload-previews">{assets.map((asset, index) => <figure key={asset.id}>{urls[index] ? <AssetPreview alt={asset.filename} src={urls[index]} /> : <span className="image-missing">Image unavailable</span>}<figcaption>{asset.filename} · {asset.width} × {asset.height}<button type="button" aria-label={`Remove ${asset.filename}`} onClick={() => { void remove(asset.id); }}>Remove</button></figcaption></figure>)}</div>
    {error && <p className="image-upload-error" role="alert">{error}</p>}
  </div>;
}

function AssetPreview({ alt, src }: { alt: string; src: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img alt={alt} src={src} />;
}

function readDimensions(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => { URL.revokeObjectURL(url); resolve({ width: image.naturalWidth, height: image.naturalHeight }); };
    image.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Selected file is not a readable image.")); };
    image.src = url;
  });
}
