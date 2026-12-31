import { create } from "zustand";

export type EditorPanel = "general" | "hero" | "features" | "socialProof" | "pricing" | "testimonials" | "faq" | "theme";
export type PreviewViewport = "desktop" | "tablet" | "mobile";

interface EditorStore {
  activePanel: EditorPanel;
  viewport: PreviewViewport;
  setActivePanel: (panel: EditorPanel) => void;
  setViewport: (viewport: PreviewViewport) => void;
}

export const viewportWidths: Record<PreviewViewport, number> = {
  desktop: 1440,
  tablet: 768,
  mobile: 375,
};

export const useEditorStore = create<EditorStore>((set) => ({
  activePanel: "general",
  viewport: "desktop",
  setActivePanel: (activePanel) => set({ activePanel }),
  setViewport: (viewport) => set({ viewport }),
}));
