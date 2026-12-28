/** Mar Vermelho (Êxodo 14): Moses walks between the walls of water and jumps what is on the way. */
export type ItemKind = "pedra" | "coral" | "tamborim";

export interface Item {
  /** Second of the stretch when it meets Moses. */
  at: number;
  kind: ItemKind;
  /** Height above the sand, in heights of Moses. */
  lift: number;
}

interface Stretch {
  /** Compared with the first one. */
  speed: number;
  /** Shortest and longest time between obstacles, in seconds. */
  gap: readonly [number, number];
}

export const STRETCHES: readonly Stretch[] = [
  { speed: 1, gap: [1.9, 2.7] },
  { speed: 1.15, gap: [1.6, 2.3] },
  { speed: 1.3, gap: [1.4, 2] },
];
/** Seconds of each stretch. */
export const LENGTH = 20;
export const HEARTS = 3;
/** Tambourines that give a heart back. */
export const HEART_EVERY = 5;

/** Jump in heights of Moses and seconds. */
export const PEAK = 1.3;
export const AIR = 0.85;
export const GRAVITY = (8 * PEAK) / AIR ** 2;
export const JUMP = (4 * PEAK) / AIR;

/** Size of the obstacles, in heights of Moses. */
export const SIZE: Record<ItemKind, { w: number; h: number }> = {
  pedra: { w: 0.5, h: 0.32 },
  coral: { w: 0.4, h: 0.5 },
  tamborim: { w: 0.36, h: 0.36 },
};

export interface Walk {
  stretch: number;
  hearts: number;
  tambourines: number;
  status: "playing" | "won" | "lost";
}

export const newWalk = (): Walk => ({ stretch: 0, hearts: HEARTS, tambourines: 0, status: "playing" });

export function meet(walk: Walk, kind: ItemKind): Walk {
  if (walk.status !== "playing") return walk;
  if (kind === "tamborim") {
    const tambourines = walk.tambourines + 1;
    const extra = tambourines % HEART_EVERY === 0 ? 1 : 0;
    return { ...walk, tambourines, hearts: Math.min(HEARTS, walk.hearts + extra) };
  }
  const hearts = walk.hearts - 1;
  return { ...walk, hearts, status: hearts <= 0 ? "lost" : "playing" };
}

export const nextStretch = (walk: Walk): Walk =>
  walk.stretch === STRETCHES.length - 1 ? { ...walk, status: "won" } : { ...walk, stretch: walk.stretch + 1 };

/** Obstacles of a stretch, always with time to land and jump again, and tambourines between them. */
export function plan(stretch: number, random: () => number = Math.random): Item[] {
  const [min, max] = STRETCHES[stretch].gap;
  const items: Item[] = [];
  let at = 2.6;
  while (at < LENGTH - 1) {
    items.push({ at, kind: random() < 0.55 ? "pedra" : "coral", lift: 0 });
    const gap = min + random() * (max - min);
    if (random() < 0.6 && at + gap < LENGTH) items.push({ at: at + gap / 2, kind: "tamborim", lift: random() < 0.5 ? 0.35 : 1.15 });
    at += gap;
  }
  return items;
}

export const walkPoints = (walk: Walk) => (walk.status === "won" ? 40 + walk.hearts * 10 : 0);
