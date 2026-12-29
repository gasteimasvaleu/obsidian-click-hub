/** 3D picture of each Bible book: src/assets/livros-3d/<normalized name>.webp, 360x360, bottom-aligned. */
const pictures = import.meta.glob<string>("/src/assets/livros-3d/*.webp", { eager: true, import: "default" });

/** Books whose file has a shorter name than the book. */
const SHORT_NAMES: Record<string, string> = {
  canticodoscanticos: "cantico",
  atosdosapostolos: "atos",
};

export function normalizeBookName(name: string): string {
  let n = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  n = n.replace(/\bsao\s+/g, "");
  n = n.replace(/^(iii|ii|i)\s+/, (m) => String(m.trim().length));
  return n.replace(/[^a-z0-9]/g, "");
}

export function getBookIllustration(name?: string | null): string | undefined {
  if (!name) return undefined;
  const key = normalizeBookName(name);
  return pictures[`/src/assets/livros-3d/${SHORT_NAMES[key] ?? key}.webp`];
}
