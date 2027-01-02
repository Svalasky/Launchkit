import { create } from "zustand";

export type EditorPanel = "general" | "hero" | "features" | "socialProof" | "pricing" | "testimonials" | "faq" | "gallery" | "theme";
export type PreviewViewport = "desktop" | "tablet" | "mobile";
export type SaveStatus = "loading" | "ready" | "saving" | "saved" | "failed" | "recovery";
export type ExportStatus = "idle" | "exporting" | "success" | "error";

interface EditorStore {
  activePanel: EditorPanel;
  viewport: PreviewViewport;
  saveStatus: SaveStatus;
  saveMessage?: string;
  exportStatus: ExportStatus;
  exportMessage?: string;
  setActivePanel: (panel: EditorPanel) => void;
  setViewport: (viewport: PreviewViewport) => void;
  setSaveStatus: (saveStatus: SaveStatus, saveMessage?: string) => void;
  setExportStatus: (exportStatus: ExportStatus, exportMessage?: string) => void;
}

export const viewportWidths: Record<PreviewViewport, number> = {
  desktop: 1440,
  tablet: 768,
  mobile: 375,
};

export const useEditorStore = create<EditorStore>((set) => ({
  activePanel: "general",
  viewport: "desktop",
  saveStatus: "loading",
  exportStatus: "idle",
  setActivePanel: (activePanel) => set({ activePanel }),
  setViewport: (viewport) => set({ viewport }),
  setSaveStatus: (saveStatus, saveMessage) => set({ saveStatus, saveMessage }),
  setExportStatus: (exportStatus, exportMessage) => set({ exportStatus, exportMessage }),
}));
