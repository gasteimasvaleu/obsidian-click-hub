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
