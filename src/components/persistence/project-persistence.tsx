"use client";

import { useEffect, useRef } from "react";
import { clearProject, loadProject, migrateProject, saveProject } from "@/lib/storage/project-storage";
import { useEditorStore } from "@/store/editor-store";
import { useProjectStore } from "@/store/project-store";

const SAVE_DEBOUNCE_MS = 500;

export function ProjectPersistence() {
  const recoveryLocked = useRef(false);
  const resetProject = useProjectStore((state) => state.resetProject);
  const saveStatus = useEditorStore((state) => state.saveStatus);
  const saveMessage = useEditorStore((state) => state.saveMessage);
  const setSaveStatus = useEditorStore((state) => state.setSaveStatus);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const loaded = loadProject();

    if (loaded.status === "valid") {
      useProjectStore.getState().hydrateProject(migrateProject(loaded.config));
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
        const result = saveProject(state.config);
        setSaveStatus(result.ok ? "saved" : "failed", result.ok ? undefined : result.message);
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
