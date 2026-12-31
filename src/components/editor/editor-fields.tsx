import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return <label className="editor-field"><span className="editor-field-label">{label}</span>{children}{hint && <span className="editor-field-hint">{hint}</span>}</label>;
}

export function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`editor-input ${props.className ?? ""}`} />;
}

export function TextArea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`editor-input editor-textarea ${props.className ?? ""}`} />;
}

export function SelectInput(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={`editor-input editor-select ${props.className ?? ""}`} />;
}

export function PanelHeading({ title, description }: { title: string; description: string }) {
  return <div className="editor-panel-heading"><h2>{title}</h2><p>{description}</p></div>;
}

export function EditorGroup({ title, children }: { title: string; children: ReactNode }) {
  return <section className="editor-group"><h3>{title}</h3><div className="editor-group-fields">{children}</div></section>;
}

export function RemoveButton({ onClick, label }: { onClick: () => void; label: string }) {
  return <button className="editor-remove" type="button" onClick={onClick}>{label}</button>;
}

export function AddButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return <button className="editor-add" type="button" onClick={onClick}><span aria-hidden="true">+</span>{children}</button>;
}
