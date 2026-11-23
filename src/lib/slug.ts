export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

/** Extracts the room code from a pasted link or raw code. */
export function extractSlug(input: string): string {
  const t = input.trim();
  const m = t.match(/alian(?:c|ç|%C3%A7)a\/([^/?#\s]+)/i);
  return slugify(m?.[1] ? decodeURIComponent(m[1]) : t);
}

export function errMsg(e: unknown): string {
  const m = (e as { message?: string })?.message ?? "Erro inesperado";
  return m;
}
