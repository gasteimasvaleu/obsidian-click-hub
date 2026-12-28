/**
 * Maná do Céu (Êxodo 16): six days of gathering, only what is enough for each day, a double portion on the
 * sixth, and rest on the seventh.
 */
export type FallingKind = "mana" | "orvalho" | "estragado";

interface Day {
  /** Portions to gather. */
  goal: number;
  /** Seconds between one fall and the next. */
  every: number;
  /** Seconds to cross the screen. */
  fall: number;
  /** Chance of a spoiled one, from 0 to 1. */
  spoiled: number;
}

export const DAYS: readonly Day[] = [
  { goal: 5, every: 0.95, fall: 3.6, spoiled: 0 },
  { goal: 6, every: 0.9, fall: 3.3, spoiled: 0.16 },
  { goal: 7, every: 0.82, fall: 3.0, spoiled: 0.2 },
  { goal: 8, every: 0.76, fall: 2.8, spoiled: 0.24 },
  { goal: 9, every: 0.7, fall: 2.6, spoiled: 0.27 },
  { goal: 14, every: 0.58, fall: 2.5, spoiled: 0.27 },
];

export const HEARTS = 3;
const DEW_CHANCE = 0.08;

export interface Run {
  /** 0 to 5. */
  day: number;
  gathered: number;
  hearts: number;
  status: "playing" | "won" | "lost";
}

export const newRun = (): Run => ({ day: 0, gathered: 0, hearts: HEARTS, status: "playing" });

/** Dew (the golden one) counts as two portions. */
const PORTIONS: Record<FallingKind, number> = { mana: 1, orvalho: 2, estragado: 0 };

/** The run after the basket catches something. */
export function catchItem(run: Run, kind: FallingKind): Run {
  if (run.status !== "playing") return run;
  if (kind === "estragado") {
    const hearts = run.hearts - 1;
    return { ...run, hearts, status: hearts <= 0 ? "lost" : "playing" };
  }
  const { goal } = DAYS[run.day];
  const gathered = Math.min(goal, run.gathered + PORTIONS[kind]);
  if (gathered < goal) return { ...run, gathered };
  if (run.day === DAYS.length - 1) return { ...run, gathered, status: "won" };
  return { ...run, day: run.day + 1, gathered: 0 };
}

export function nextKind(day: number, random: () => number = Math.random): FallingKind {
  const roll = random();
  if (roll < DAYS[day].spoiled) return "estragado";
  return roll > 1 - DEW_CHANCE ? "orvalho" : "mana";
}

/** Points for the profile: finishing is worth 40, and each heart kept adds 10. */
export const manaPoints = (run: Run) => (run.status === "won" ? 40 + run.hearts * 10 : 0);
