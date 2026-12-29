/**
 * Vivid tones for a grid of `.aura-card.aura-compact` cards, the same nine as the Home carousel.
 * Nine different tones in a row, so neighbours never match in grids of 2 to 5 columns.
 */
const CARD_TONES = [
  "glow-vivid-blue",
  "glow-lime",
  "glow-vivid-purple",
  "glow-yellow",
  "glow-hot-pink",
  "glow-cyan",
  "glow-vivid-red",
  "glow-electric-blue",
  "glow-orange",
] as const;

export const cardTone = (index: number): string => CARD_TONES[index % CARD_TONES.length];

/** Game pictures have purple parts (the quiz "?"), which fade on the purple tone. */
const GAME_TONES = CARD_TONES.filter((tone) => tone !== "glow-vivid-purple");

export const gameTone = (index: number): string => GAME_TONES[index % GAME_TONES.length];

/** One tone per group of Bible books (bible_books.category). The book pictures avoid their group's tone. */
const BOOK_TONES: Record<string, string> = {
  pentateuco: "glow-vivid-purple",
  historicos: "glow-lime",
  poeticos: "glow-hot-pink",
  profetas_maiores: "glow-vivid-blue",
  profetas_menores: "glow-orange",
  deuterocanonicos: "glow-cyan",
  evangelhos: "glow-vivid-red",
  historico: "glow-vivid-purple",
  cartas_paulo: "glow-vivid-blue",
  cartas_gerais: "glow-lime",
  profetico: "glow-hot-pink",
};

export const bookTone = (category?: string | null): string => BOOK_TONES[category ?? ""] ?? "glow-vivid-purple";
