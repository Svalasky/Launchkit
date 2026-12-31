"use client";

import { useState } from "react";
import { useEditorStore } from "@/store/editor-store";
import { useProjectStore } from "@/store/project-store";
import { downloadWebsiteZip, generateWebsiteZip } from "@/lib/export/zip-generator";

export function ExportControl() {
  const [message, setMessage] = useState("");
  const config = useProjectStore((state) => state.config);
  const status = useEditorStore((state) => state.exportStatus);
  const setExportStatus = useEditorStore((state) => state.setExportStatus);

  async function handleExport() {
    setMessage("");
    setExportStatus("exporting");
    try {
      const website = await generateWebsiteZip(config);
      downloadWebsiteZip(website);
      setExportStatus("success");
      setMessage(`Downloaded ${website.filename}`);
    } catch (error) {
      const detail = error instanceof Error ? error.message : "Unexpected export error.";
      setExportStatus("error");
      setMessage(detail.startsWith("Project failed validation") || detail.includes(":") ? detail : `Export failed: ${detail}`);
    }
  }

  return <div className="export-control">
    <button className="export-button" disabled={status === "exporting"} type="button" onClick={handleExport}>
      {status === "exporting" ? "Exporting..." : status === "success" ? "Exported" : "Export"}
      {status !== "exporting" && <span aria-hidden="true">↗</span>}
    </button>
    {message && <span className={`export-feedback export-feedback-${status}`} role={status === "error" ? "alert" : "status"} aria-live="polite">{message}</span>}
  </div>;
}
