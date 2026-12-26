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
