"use client";

import { useEffect, useRef } from "react";
import { clearProject, loadProject, migrateProject, saveProject } from "@/lib/storage/project-storage";
import { useEditorStore } from "@/store/editor-store";
import { useProjectStore } from "@/store/project-store";
import { clearImageAssets, getAllImageAssetBlobs } from "@/lib/storage/asset-storage";

const SAVE_DEBOUNCE_MS = 500;

export function ProjectPersistence() {
  const recoveryLocked = useRef(false);
  const resetProject = useProjectStore((state) => state.resetProject);
  const saveStatus = useEditorStore((state) => state.saveStatus);
  const saveMessage = useEditorStore((state) => state.saveMessage);
  const setSaveStatus = useEditorStore((state) => state.setSaveStatus);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let loaded;
    try {
      loaded = loadProject();
    } catch (error) {
      setSaveStatus("failed", error instanceof Error ? error.message : "Project could not be loaded.");
      return;
    }

    if (loaded.status === "valid") {
      const migrated = migrateProject(loaded.config);
      useProjectStore.getState().hydrateProject(migrated);
      if (loaded.config.schemaVersion !== migrated.schemaVersion) saveProject(migrated);
      setSaveStatus("saved");
    } else if (loaded.status === "missing") {
      setSaveStatus("ready");
    } else if (loaded.status === "invalid") {
      recoveryLocked.current = true;
      setSaveStatus("recovery", `${loaded.message} Existing data was left untouched.`);
    } else if (loaded.status === "unsupported") {
      recoveryLocked.current = true;
      setSaveStatus("recovery", `Saved schema version ${loaded.version} is not supported. Existing data was left untouched.`);
    } else {
      setSaveStatus("failed", loaded.message);
    }

    const unsubscribe = useProjectStore.subscribe((state, previous) => {
      if (state.config === previous.config) return;
      if (recoveryLocked.current) return;
      if (timer) clearTimeout(timer);
      setSaveStatus("saving");
      timer = setTimeout(() => {
        void getAllImageAssetBlobs().then(async (blobs) => {
          const missing = state.config.assets.filter((asset) => !blobs.has(asset.id));
          if (missing.length) {
            setSaveStatus("failed", `Missing image data: ${missing.map((asset) => asset.filename).join(", ")}. Replace missing images.`);
            return;
          }
          const result = saveProject(state.config);
          setSaveStatus(result.ok ? "saved" : "failed", result.ok ? undefined : result.message);
        }).catch((error: unknown) => setSaveStatus("failed", error instanceof Error ? error.message : "Image storage could not be read."));
      }, SAVE_DEBOUNCE_MS);
    });

    return () => {
      unsubscribe();
      if (timer) clearTimeout(timer);
    };
  }, [setSaveStatus]);

  function handleReset() {
    if (!window.confirm("Reset this project to the LAUNCHKIT demo? This replaces the saved project.")) return;
    const cleared = clearProject();
    if (!cleared.ok) {
      setSaveStatus("failed", cleared.message);
      return;
    }
    recoveryLocked.current = false;
    resetProject();
    const saved = saveProject(useProjectStore.getState().config);
    if (!saved.ok) {
      setSaveStatus("failed", saved.message);
      return;
    }
    void clearImageAssets().catch((error: unknown) => setSaveStatus("failed", error instanceof Error ? error.message : "Project images could not be cleared."));
  }

  return (
    <>
      <span className={`save-status save-status-${saveStatus}`} role="status" aria-live="polite" title={saveMessage}>
        <span aria-hidden="true" className="save-status-dot" />
        {saveStatus === "loading" && "Loading project"}
        {saveStatus === "ready" && "Not saved yet"}
        {saveStatus === "saving" && "Saving..."}
        {saveStatus === "saved" && "Saved"}
        {saveStatus === "failed" && "Save failed"}
        {saveStatus === "recovery" && "Recovery needed"}
      </span>
      <button className="reset-project-button" type="button" onClick={handleReset}>Reset project</button>
      {(saveStatus === "failed" || saveStatus === "recovery") && <p className="persistence-message" role="alert">{saveMessage}{saveStatus === "recovery" && " Use Reset project only if you want to replace the saved data."}</p>}
    </>
  );
}
