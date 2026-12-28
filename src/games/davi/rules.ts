/** Davi e Golias (1 Samuel 17): five smooth stones from the stream, one for each round. */
interface Round {
  /** How far Goliath walks to each side, as part of the width. */
  sway: number;
  /** Radians per second of his walk. */
  pace: number;
  shield: boolean;
  /** Part of the path shown while aiming. */
  preview: number;
}

export const ROUNDS: readonly Round[] = [
  { sway: 0, pace: 0, shield: false, preview: 1 },
  { sway: 0.07, pace: 1, shield: false, preview: 0.85 },
  { sway: 0.11, pace: 1.3, shield: false, preview: 0.75 },
  { sway: 0.06, pace: 1.1, shield: true, preview: 0.75 },
  { sway: 0.11, pace: 1.5, shield: true, preview: 0.65 },
];
export const HEARTS = 3;

export interface Duel {
  hits: number;
  hearts: number;
  status: "playing" | "won" | "lost";
}

export const newDuel = (): Duel => ({ hits: 0, hearts: HEARTS, status: "playing" });

export function land(duel: Duel, hit: boolean): Duel {
  if (duel.status !== "playing") return duel;
  if (hit) {
    const hits = duel.hits + 1;
    return { ...duel, hits, status: hits === ROUNDS.length ? "won" : "playing" };
  }
  const hearts = duel.hearts - 1;
  return { ...duel, hearts, status: hearts <= 0 ? "lost" : "playing" };
}

export interface Point {
  x: number;
  y: number;
}

/** Where everybody stands, by the size of the screen. */
export function field(w: number, h: number) {
  const boy = Math.min(w * 0.46, h * 0.25);
  const david = { x: w * 0.22, y: h * 0.95 };
  return {
    /** Heights. */
    boy,
    giant: Math.min(w * 0.62, h * 0.36),
    /** Feet. */
    david,
    goliath: { x: w * 0.71, y: h * 0.64 },
    /** Hand of David in the picture, and the pouch of the sling, where the stone waits. */
    hand: { x: david.x + boy * 0.243, y: david.y - boy * 0.86 },
    pouch: { x: david.x + boy * 0.254, y: david.y - boy * 0.69 },
  };
}

export const isHit = ({ x, y }: Point, goliath: Point, giant: number) =>
  Math.abs(x - goliath.x) < giant * 0.29 && y > goliath.y - giant * 0.97 && y < goliath.y;

/** Downward pull, in pixels per second², for a screen this tall. */
export const gravity = (h: number) => h * 0.95;

/** Speed of the stone for a pull of the sling: it goes the opposite way, stronger the longer the pull. */
export function launch(pull: Point, w: number, h: number): Point {
  const longest = Math.min(w, h) * 0.36;
  const length = Math.hypot(pull.x, pull.y);
  if (length === 0) return { x: 0, y: 0 };
  const top = Math.sqrt(gravity(h) * (w * 1.25 + h * 0.95));
  const power = (Math.min(length, longest) / longest) * top;
  return { x: (-pull.x / length) * power, y: (-pull.y / length) * power };
}

export const flight = (from: Point, speed: Point, h: number, t: number): Point => ({
  x: from.x + speed.x * t,
  y: from.y + speed.y * t + (gravity(h) * t * t) / 2,
});

export const duelPoints = (duel: Duel) => (duel.status === "won" ? 40 + duel.hearts * 10 : 0);
