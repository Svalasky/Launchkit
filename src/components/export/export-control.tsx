"use client";

import { useState } from "react";
import { useEditorStore } from "@/store/editor-store";
import { useProjectStore } from "@/store/project-store";
import { downloadWebsiteZip, generateWebsiteZip } from "@/lib/export/zip-generator";
import { downloadProjectJson, generateProjectJson } from "@/lib/export/project-json-generator";
import { getAllImageAssetBlobs, getImageAssetBlobs } from "@/lib/storage/asset-storage";

export function ExportControl() {
  const [message, setMessage] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const status = useEditorStore((state) => state.exportStatus);
  const setExportStatus = useEditorStore((state) => state.setExportStatus);

  async function handleExport(kind: "website" | "project") {
    setMessage("");
    setExportStatus("exporting");
    try {
      const filename = kind === "website"
        ? await (async () => {
          const config = useProjectStore.getState().config;
          const blobs = await getImageAssetBlobs(config.assets.map((asset) => asset.id));
          const website = await generateWebsiteZip(config, blobs);
          downloadWebsiteZip(website);
          return website.filename;
        })()
        : await (async () => {
          const config = useProjectStore.getState().config;
          const blobs = await getAllImageAssetBlobs();
          const project = await generateProjectJson(config, blobs);
          downloadProjectJson(project);
          return project.filename;
        })();
      setExportStatus("success");
      setMessage(`Downloaded ${filename}`);
    } catch (error) {
      const detail = error instanceof Error ? error.message : "Unexpected export error.";
      setExportStatus("error");
      setMessage(detail.startsWith("Project failed validation") || detail.includes(":") ? detail : `Export failed: ${detail}`);
    }
  }

  return <div className="export-control">
    <button aria-expanded={menuOpen} aria-haspopup="menu" className="export-button" disabled={status === "exporting"} type="button" onClick={() => setMenuOpen((open) => !open)}>
      {status === "exporting" ? "Exporting..." : status === "success" ? "Exported" : "Export"}
      {status !== "exporting" && <span aria-hidden="true">⌄</span>}
    </button>
    {menuOpen && <div className="export-menu" role="menu" aria-label="Export options">
      <button className="export-menu-item" role="menuitem" type="button" onClick={() => { setMenuOpen(false); void handleExport("website"); }}><strong>Static Website ZIP</strong><span>Download a ready-to-deploy HTML, CSS, and JavaScript website.</span></button>
      <button className="export-menu-item" role="menuitem" type="button" onClick={() => { setMenuOpen(false); void handleExport("project"); }}><strong>Project Configuration JSON</strong><span>Download your editable LAUNCHKIT project configuration for backup and portability.</span></button>
    </div>}
    {message && <span className={`export-feedback export-feedback-${status}`} role={status === "error" ? "alert" : "status"} aria-live="polite">{message}</span>}
  </div>;
}
