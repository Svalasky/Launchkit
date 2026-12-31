import { Button } from "@/components/ui/button";
import { SectionLabel } from "@/components/ui/section-label";
import { TemplatePreview } from "@/components/preview/template-preview";
import { defaultProject } from "@/data/default-project";

function Mark() {
  return <span aria-hidden="true" className="grid size-7 place-items-center rounded-[7px] bg-[var(--lk-text)] text-[11px] font-bold tracking-[-0.08em] text-white">lk</span>;
}

export default function Home() {
  return (
    <main className="workspace">
      <aside className="sidebar" aria-label="Editor sidebar">
        <header className="sidebar-header flex h-16 items-center gap-3 px-6">
          <Mark />
          <span className="text-[13px] font-bold tracking-[-0.03em]">LAUNCHKIT</span>
        </header>
        <div className="sidebar-content flex-1 px-6 pb-6 pt-8">
          <SectionLabel>Project</SectionLabel>
          <div className="mb-9 flex items-center justify-between border-b border-[var(--lk-border)] pb-4">
            <span className="text-[13px] font-semibold">Untitled landing page</span>
            <span aria-hidden="true" className="text-[var(--lk-muted)]">···</span>
          </div>
          <SectionLabel>Edit page</SectionLabel>
          <nav aria-label="Page sections" className="mt-3 space-y-1">
            <a aria-current="page" className="flex min-h-10 items-center gap-3 rounded-md bg-[var(--lk-app-bg)] px-3 text-[13px] font-semibold" href="#page-content">
              <span aria-hidden="true" className="h-4 w-[2px] rounded-full bg-[var(--lk-text)]" />Page content
            </a>
            <a className="flex min-h-10 items-center gap-3 rounded-md px-3 text-[13px] text-[var(--lk-muted)] hover:bg-[var(--lk-app-bg)] hover:text-[var(--lk-text)]" href="#theme">
              <span aria-hidden="true" className="h-4 w-[2px] rounded-full bg-transparent" />Theme
            </a>
          </nav>
          <div className="mt-8 border-t border-[var(--lk-border)] pt-6" id="page-content">
            <SectionLabel>Page content</SectionLabel>
            <p className="mt-3 text-xs leading-5 text-[var(--lk-muted)]">Your editing controls will appear here.</p>
          </div>
          <div className="mt-7 border-t border-[var(--lk-border)] pt-6" id="theme">
            <SectionLabel>Theme</SectionLabel>
            <p className="mt-3 text-xs leading-5 text-[var(--lk-muted)]">Design settings will appear here.</p>
          </div>
        </div>
        <footer className="border-t border-[var(--lk-border)] px-6 py-4 text-[11px] text-[var(--lk-muted)]">A thoughtful page starts here.</footer>
      </aside>

      <section className="main-area" aria-label="Preview workspace">
        <header className="toolbar">
          <div className="flex min-w-0 items-center gap-2 text-xs">
            <span className="truncate text-[var(--lk-muted)]">Untitled project</span>
            <span aria-hidden="true" className="text-[var(--lk-border)]">/</span>
            <span className="font-semibold">Preview</span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span className="mr-2 hidden text-[11px] text-[var(--lk-muted)] sm:inline">{defaultProject.template.replaceAll("-", " ")}</span>
            <Button size="small" variant="quiet" aria-label="Tablet preview">Tablet</Button>
            <Button size="small" variant="quiet" aria-label="Mobile preview">Mobile</Button>
            <span className="mx-1 hidden h-5 w-px bg-[var(--lk-border)] sm:block" />
            <Button size="small" variant="primary" disabled>Export</Button>
          </div>
        </header>

        <div className="preview-workspace">
          <div className="mx-auto mb-4 flex w-full max-w-[1056px] items-center justify-between">
            <p className="text-[11px] font-medium text-[var(--lk-muted)]">Live preview</p>
            <p className="text-[11px] text-[var(--lk-muted)]">1440 px</p>
          </div>
          <div className="preview-frame" aria-label={`${defaultProject.template} landing page preview`}>
            <TemplatePreview config={defaultProject} />
          </div>
          <div className="mx-auto mt-4 flex w-full max-w-[1056px] justify-between text-[10px] text-[var(--lk-muted)]">
            <span>Preview workspace</span>
            <span>LAUNCHKIT</span>
          </div>
        </div>
      </section>
    </main>
  );
}
