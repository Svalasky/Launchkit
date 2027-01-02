"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ACCEPTED_IMAGE_TYPES, getImageAssetBlob, removeImageAsset, saveImageAsset, validateImageFile } from "@/lib/storage/asset-storage";
import { MAX_PROJECT_ASSET_BYTES } from "@/config/project-schema";
import { useProjectStore } from "@/store/project-store";
import { saveProject } from "@/lib/storage/project-storage";
import type { ImageAssetKind, ImageAssetRef } from "@/types/project-config";

export function ImageUpload({ label, kind, assetId, onChange, multiple = false }: { label: string; kind: ImageAssetKind; assetId?: string; onChange: (ids: string[]) => void; multiple?: boolean }) {
  const inputId = useId();
  const config = useProjectStore((state) => state.config);
  const addAsset = useProjectStore((state) => state.addImageAsset);
  const removeAsset = useProjectStore((state) => state.removeImageAsset);
  const setLogoAsset = useProjectStore((state) => state.setLogoAsset);
  const setHeroImages = useProjectStore((state) => state.setHeroImages);
  const [urls, setUrls] = useState<string[]>([]);
  const [error, setError] = useState("");
  const selectionVersion = useRef(0);
  const assetIdRef = useRef<string[]>(assetId?.split(",").filter(Boolean) ?? []);
  const committedReplacement = useRef(false);
  const ids = multiple ? (assetId ? assetId.split(",").filter(Boolean) : []) : assetId ? [assetId] : [];
  const assets = ids.map((id) => config.assets.find((asset) => asset.id === id)).filter((asset): asset is ImageAssetRef => Boolean(asset));
  const assetKey = assets.map((asset) => asset.id).join("|");

  useEffect(() => () => { selectionVersion.current += 1; }, []);

  useEffect(() => {
    if (committedReplacement.current) {
      committedReplacement.current = false;
      return;
    }
    const nextIds = assetId?.split(",").filter(Boolean) ?? [];
    assetIdRef.current = nextIds;
  }, [assetId]);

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

  async function handleFiles(files: FileList | null, replaceIndex?: number) {
    if (!files?.length) return;
    const version = ++selectionVersion.current;
    setError("");
    const selected = multiple ? [...files] : [files[0]];
    const currentTotal = config.assets.reduce((total, asset) => total + asset.size, 0);
    const oldBytes = replaceIndex !== undefined ? (assets[replaceIndex]?.size ?? 0) : multiple ? 0 : assets.reduce((total, asset) => total + asset.size, 0);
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
      const id = crypto.randomUUID();
      const asset: ImageAssetRef = { id, filename: file.name, mimeType: file.type as ImageAssetRef["mimeType"], size: file.size, kind, width: dimensions.width, height: dimensions.height };
      try {
        await saveImageAsset(asset, file);
        if (version !== selectionVersion.current) {
          await removeImageAsset(id).catch(() => undefined);
          return;
        }
        const currentIds = assetIdRef.current;
        const currentId = replaceIndex !== undefined ? currentIds[replaceIndex] : (!multiple ? currentIds[0] : undefined);
        const existing = currentId ? currentId.split(",").filter(Boolean)[0] : undefined;
        if (replaceIndex !== undefined && !existing) {
          const nextIds = [...currentIds];
          nextIds[replaceIndex] = id;
          const oldAsset = assets[replaceIndex];
          if (!oldAsset || !useProjectStore.getState().replaceImageAsset(oldAsset.id, asset)) {
            await removeImageAsset(id).catch(() => undefined);
            setError("Image changed before replacement finished. Select the replacement again.");
            return;
          }
          if (kind === "hero") setHeroImages(nextIds);
          onChange(nextIds);
          const saved = saveProject(useProjectStore.getState().config);
          if (!saved.ok) {
            if (oldAsset) useProjectStore.getState().rollbackImageAssetReplacement(id, oldAsset);
            else useProjectStore.getState().removeImageAsset(id);
            assetIdRef.current = currentIds;
            await removeImageAsset(id).catch(() => undefined);
            setError(saved.message);
            return;
          }
          assetIdRef.current = nextIds;
          if (oldAsset) await removeImageAsset(oldAsset.id).catch(() => undefined);
          added.push(id);
          continue;
        }
        if (existing) {
          const oldAsset = useProjectStore.getState().config.assets.find((item) => item.id === existing);
          if (!oldAsset || !useProjectStore.getState().replaceImageAsset(existing, asset)) {
            await removeImageAsset(id).catch(() => undefined);
            setError("Image changed before replacement finished. Select the replacement again.");
            return;
          }
          const nextIds = multiple
            ? currentIds.map((current, index) => index === replaceIndex ? id : current)
            : [id];
          assetIdRef.current = nextIds;
          committedReplacement.current = true;
          const saved = saveProject(useProjectStore.getState().config);
          if (!saved.ok) {
            assetIdRef.current = currentIds;
            committedReplacement.current = false;
            useProjectStore.getState().rollbackImageAssetReplacement(id, oldAsset);
            await removeImageAsset(id).catch(() => undefined);
            setError(saved.message);
            return;
          }
          assetIdRef.current = nextIds;
          if (kind === "logo") setLogoAsset(id);
          if (kind === "hero") setHeroImages(nextIds);
          if (multiple) {
            onChange(nextIds);
          }
          await removeImageAsset(existing).catch(() => undefined);
        } else if (replaceIndex === undefined) addAsset(asset);
        added.push(id);
      } catch (storageError) {
        if (version === selectionVersion.current) await removeImageAsset(id).catch(() => undefined);
        setError(storageError instanceof Error ? storageError.message : "Image could not be saved in browser storage.");
        break;
      }
    }
    if (version !== selectionVersion.current) return;
    if (added.length && replaceIndex === undefined) {
      const nextIds = multiple ? [...assetIdRef.current, ...added] : [added[0]];
      assetIdRef.current = nextIds;
      onChange(nextIds);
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
    <div className="image-upload-previews">{assets.map((asset, index) => <figure key={asset.id}>{urls[index] ? <AssetPreview alt={asset.filename} src={urls[index]} /> : <span className="image-missing">Image unavailable</span>}<figcaption>{asset.filename} · {asset.width} × {asset.height}<label className="image-replace-label">Replace<input aria-label={`Replace ${asset.filename}`} accept={ACCEPTED_IMAGE_TYPES.join(",")} type="file" onChange={(event) => { void handleFiles(event.target.files, index); event.currentTarget.value = ""; }} /></label><button type="button" aria-label={`Remove ${asset.filename}`} onClick={() => { void remove(asset.id); }}>Remove</button></figcaption></figure>)}</div>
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
