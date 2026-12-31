export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character] ?? character);
}

export function escapeAttribute(value: string): string {
  return escapeHtml(value).replace(/`/g, "&#96;");
}

export function safeUrl(value: string): string {
  const trimmed = value.trim();
  if (trimmed.startsWith("#") && trimmed.length > 1) return escapeAttribute(trimmed);
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return escapeAttribute(trimmed);
  try {
    const parsed = new URL(trimmed);
    if (["http:", "https:", "mailto:"].includes(parsed.protocol)) return escapeAttribute(trimmed);
  } catch {
    return "#";
  }
  return "#";
}

export function safeImageUrl(value: string): string | undefined {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? escapeAttribute(value) : undefined;
  } catch {
    if (value.startsWith("/") && !value.startsWith("//")) return escapeAttribute(value);
    return undefined;
  }
}

export function sanitizeFilename(value: string): string {
  const safe = value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase()
    .slice(0, 64)
    .replace(/-+$/g, "");
  return safe || "launchkit-website";
}

export function isAllowedUrl(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed.startsWith("#") && trimmed.length > 1) return true;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  try {
    return ["http:", "https:", "mailto:"].includes(new URL(trimmed).protocol);
  } catch {
    return false;
  }
}
