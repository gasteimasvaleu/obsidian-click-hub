import { shuffled } from "../puzzle/pieces";

/** Arca de Noé (Gênesis 7): two of each kind go into the ark. Nobody loses; fewer mistakes, more points. */
export const ANIMALS = ["leao", "elefante", "girafa", "zebra", "ovelha", "coelho", "macaco", "tartaruga"] as const;
export type Animal = (typeof ANIMALS)[number];

/** Pairs and speed of the animals, in widths of an animal per second. */
export const ROUNDS = [
  { pairs: 3, speed: 0 },
  { pairs: 5, speed: 0.22 },
  { pairs: 8, speed: 0.34 },
] as const;
export const ALL_PAIRS = ROUNDS.reduce((sum, { pairs }) => sum + pairs, 0);

export interface Boarding {
  round: number;
  /** Pairs aboard in this round. */
  aboard: number;
  mistakes: number;
  status: "playing" | "won";
}

export const newBoarding = (): Boarding => ({ round: 0, aboard: 0, mistakes: 0, status: "playing" });

/** Two of each animal of the round, shuffled. */
export function herd(round: number, random: () => number = Math.random): Animal[] {
  const kinds = shuffled(ANIMALS.length, random).slice(0, ROUNDS[round].pairs).map((i) => ANIMALS[i]);
  return shuffled(kinds.length * 2, random).map((i) => kinds[i % kinds.length]);
}

export function join(boarding: Boarding, a: Animal, b: Animal): Boarding {
  if (a !== b) return { ...boarding, mistakes: boarding.mistakes + 1 };
  const aboard = boarding.aboard + 1;
  if (aboard < ROUNDS[boarding.round].pairs) return { ...boarding, aboard };
  if (boarding.round === ROUNDS.length - 1) return { ...boarding, aboard, status: "won" };
  return { ...boarding, round: boarding.round + 1, aboard: 0 };
}

export const boardingPoints = ({ status, mistakes }: Boarding) => (status === "won" ? 40 + Math.max(0, 30 - mistakes * 5) : 0);
