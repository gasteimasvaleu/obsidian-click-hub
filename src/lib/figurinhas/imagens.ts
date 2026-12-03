const files = import.meta.glob("@/assets/figurinhas/*.webp", { eager: true, import: "default" }) as Record<string, string>;
export const imagemFigurinha = (id: string) => Object.entries(files).find(([k]) => k.endsWith(`/${id}.webp`))?.[1] ?? "";
export const checkStickers = () => window.dispatchEvent(new Event("stickers:check"));
