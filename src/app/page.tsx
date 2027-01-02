"use client";

import { EditorPanel } from "@/components/editor/editor-panel";
import { TemplatePreview } from "@/components/preview/template-preview";
import { ProjectPersistence } from "@/components/persistence/project-persistence";
import { ExportControl } from "@/components/export/export-control";
import { useProjectStore } from "@/store/project-store";
import { useEditorStore, viewportWidths, type EditorPanel as EditorPanelId, type PreviewViewport } from "@/store/editor-store";

const panels: Array<{ id: EditorPanelId; label: string; mark: string }> = [
  { id: "general", label: "General", mark: "G" },
  { id: "hero", label: "Hero", mark: "H" },
  { id: "features", label: "Features", mark: "F" },
  { id: "socialProof", label: "Social Proof", mark: "S" },
  { id: "pricing", label: "Pricing", mark: "P" },
  { id: "testimonials", label: "Testimonials", mark: "T" },
  { id: "faq", label: "FAQ", mark: "?" },
  { id: "gallery", label: "Gallery", mark: "▧" },
  { id: "theme", label: "Theme", mark: "◐" },
];

const viewports: Array<{ id: PreviewViewport; label: string }> = [
  { id: "desktop", label: "Desktop" },
  { id: "tablet", label: "Tablet" },
  { id: "mobile", label: "Mobile" },
];

function Mark() {
  return <span aria-hidden="true" className="grid size-7 place-items-center rounded-[7px] bg-[var(--lk-text)] text-[11px] font-bold tracking-[-0.08em] text-white">lk</span>;
}

export default function Home() {
  const config = useProjectStore((state) => state.config);
  const activePanel = useEditorStore((state) => state.activePanel);
  const setActivePanel = useEditorStore((state) => state.setActivePanel);
  const viewport = useEditorStore((state) => state.viewport);
  const setViewport = useEditorStore((state) => state.setViewport);
  const viewportWidth = viewportWidths[viewport];

  return (
    <main className="workspace">
      <aside className="sidebar" aria-label="Editor sidebar">
        <header className="sidebar-header flex h-16 items-center gap-3 px-6"><Mark /><span className="text-[13px] font-bold tracking-[-0.03em]">LAUNCHKIT</span></header>
        <div className="sidebar-content flex-1 px-4 pb-5 pt-5">
          <div className="project-summary"><span className="project-summary-label">CURRENT PROJECT</span><strong>{config.projectName || "Untitled project"}</strong><span className="project-summary-status"><i />Changes are live in preview</span></div>
          <p className="editor-nav-label">BUILD YOUR PAGE</p>
          <nav aria-label="Editor panels" className="editor-nav">
            {panels.map((panel) => <button aria-current={activePanel === panel.id ? "page" : undefined} className={`editor-nav-item ${activePanel === panel.id ? "is-active" : ""}`} key={panel.id} onClick={() => setActivePanel(panel.id)} type="button"><span aria-hidden="true" className="editor-nav-mark">{panel.mark}</span>{panel.label}{activePanel === panel.id && <span className="editor-nav-current" aria-hidden="true" />}</button>)}
          </nav>
          <div className="sidebar-panel"><EditorPanel /></div>
        </div>
        <footer className="sidebar-footer"><span>LAUNCHKIT</span><span>Thoughtful pages, made simple.</span></footer>
      </aside>

      <section className="main-area" aria-label="Preview workspace">
        <header className="toolbar">
          <div className="toolbar-project"><span className="toolbar-project-name">{config.projectName || "Untitled project"}</span><span aria-hidden="true" className="toolbar-divider">/</span><span>Live preview</span></div>
          <div className="toolbar-actions">
            <ProjectPersistence />
            <div className="viewport-controls" aria-label="Preview viewport">
              {viewports.map((item) => <button aria-label={`${item.label} preview`} aria-pressed={viewport === item.id} className={`viewport-button ${viewport === item.id ? "is-selected" : ""}`} key={item.id} onClick={() => setViewport(item.id)} type="button"><ViewportIcon viewport={item.id} /><span>{item.label}</span></button>)}
            </div>
            <ExportControl />
          </div>
        </header>
        <div className="preview-workspace">
          <div className="preview-meta"><span>Preview / {config.template.replaceAll("-", " ")}</span><span>{viewportWidth}px</span></div>
          <div className={`preview-viewport viewport-${viewport}`} style={{ width: `${viewportWidth}px` }} aria-label={`${viewport} preview at ${viewportWidth} pixels`}>
            <TemplatePreview config={config} />
          </div>
          <div className="preview-caption"><span>Changes appear as you edit</span><span>{config.brand.name}</span></div>
        </div>
      </section>
    </main>
  );
}

function ViewportIcon({ viewport }: { viewport: PreviewViewport }) {
  if (viewport === "mobile") return <svg aria-hidden="true" viewBox="0 0 16 16"><rect x="4.5" y="1.5" width="7" height="13" rx="1.2" /><path d="M7 12.2h2" /></svg>;
  if (viewport === "tablet") return <svg aria-hidden="true" viewBox="0 0 16 16"><rect x="2.5" y="1.5" width="11" height="13" rx="1.2" /><path d="M7.2 12.2h1.6" /></svg>;
  return <svg aria-hidden="true" viewBox="0 0 16 16"><rect x="1.5" y="2" width="13" height="9" rx="1" /><path d="M5.5 14h5M8 11v3" /></svg>;
}
