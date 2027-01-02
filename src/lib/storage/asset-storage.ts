import { MAX_IMAGE_SIZE_BYTES } from "../../config/project-schema.ts";
import type { ImageAssetRef } from "../../types/project-config.ts";

const DATABASE_NAME = "launchkit-assets";
const STORE_NAME = "assets";
export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export function validateImageFile(file: Pick<File, "type" | "size" | "name">): string | undefined {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type as (typeof ACCEPTED_IMAGE_TYPES)[number])) return "Choose a JPEG, PNG, or WebP image.";
  if (file.size <= 0 || file.size > MAX_IMAGE_SIZE_BYTES) return "Each image must be larger than 0 bytes and no larger than 5 MB.";
  if (!/\.(jpe?g|png|webp)$/i.test(file.name)) return "Image filename must use .jpg, .jpeg, .png, or .webp.";
  return undefined;
}

export function decodePortableImageAsset(asset: ImageAssetRef & { data: string }): Blob {
  let binary: string;
  try {
    binary = atob(asset.data);
  } catch {
    throw new Error(`Image data for ${asset.filename} is invalid base64.`);
  }
  if (binary.length !== asset.size) throw new Error(`Image data for ${asset.filename} does not match declared size.`);
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  return new Blob([bytes], { type: asset.mimeType });
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE_NAME, { keyPath: "id" });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Image storage could not be opened."));
  });
}

export async function saveImageAsset(asset: ImageAssetRef, blob: Blob): Promise<void> {
  const database = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");
    transaction.objectStore(STORE_NAME).put({ id: asset.id, blob, mimeType: asset.mimeType });
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error("Image could not be saved."));
    transaction.onabort = () => reject(transaction.error ?? new Error("Image save was interrupted."));
  }).finally(() => database.close());
}

export async function getImageAssetBlob(id: string): Promise<Blob | undefined> {
  const database = await openDatabase();
  return new Promise((resolve, reject) => {
    const request = database.transaction(STORE_NAME, "readonly").objectStore(STORE_NAME).get(id);
    request.onsuccess = () => { database.close(); resolve(request.result?.blob as Blob | undefined); };
    request.onerror = () => { database.close(); reject(request.error ?? new Error("Image could not be read.")); };
  });
}

export async function removeImageAsset(id: string): Promise<void> {
  const database = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");
    transaction.objectStore(STORE_NAME).delete(id);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error("Image could not be removed."));
  }).finally(() => database.close());
}

export async function clearImageAssets(): Promise<void> {
  const database = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");
    transaction.objectStore(STORE_NAME).clear();
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error("Images could not be cleared."));
    transaction.onabort = () => reject(transaction.error ?? new Error("Image cleanup was interrupted."));
  }).finally(() => database.close());
}

export async function getImageAssetBlobs(ids: string[]): Promise<Map<string, Blob>> {
  const entries = await Promise.all(ids.map(async (id) => [id, await getImageAssetBlob(id)] as const));
  return new Map(entries.filter((entry): entry is readonly [string, Blob] => Boolean(entry[1])));
}

export async function getAllImageAssetBlobs(): Promise<Map<string, Blob>> {
  const database = await openDatabase();
  return new Promise((resolve, reject) => {
    const request = database.transaction(STORE_NAME, "readonly").objectStore(STORE_NAME).getAll();
    request.onsuccess = () => { database.close(); resolve(new Map(request.result.map((item) => [item.id as string, item.blob as Blob]))); };
    request.onerror = () => { database.close(); reject(request.error ?? new Error("Images could not be read.")); };
  });
}

export async function replaceImageAssets(entries: Array<{ asset: ImageAssetRef; blob: Blob }>): Promise<void> {
  if (entries.reduce((total, entry) => total + entry.blob.size, 0) > 25 * 1024 * 1024) {
    throw new Error("Project images exceed the 25 MB total limit.");
  }
  for (const { asset, blob } of entries) {
    if (blob.size !== asset.size || blob.type !== asset.mimeType) throw new Error(`Image data for ${asset.filename} failed integrity validation.`);
  }
  const database = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    for (const entry of entries) store.put({ id: entry.asset.id, blob: entry.blob, mimeType: entry.asset.mimeType });
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error("Imported images could not be saved."));
    transaction.onabort = () => reject(transaction.error ?? new Error("Imported image save was interrupted."));
  }).finally(() => database.close());
}

export async function savePortableImageAssets(assets: Array<ImageAssetRef & { data: string }>): Promise<void> {
  const entries = assets.map((asset) => ({ asset, blob: decodePortableImageAsset(asset) }));
  await replaceImageAssets(entries);
}
