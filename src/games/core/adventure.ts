import type { GameHandle } from "./createGame";

export type Status = "playing" | "won" | "lost";

/** What the page shows about a running game. */
export interface Progress {
  /** Short name of the stage, in the header. */
  title: string;
  done: number;
  total: number;
  /** In place of "done/total". */
  label?: string;
  /** Hearts left; not shown in games without them. */
  hearts: number;
  status: Status;
  points: number;
  /** Big text over the game when a stage starts. */
  banner: { title: string; text: string };
}

export interface AdventureOptions {
  reducedMotion: boolean;
  /** Height covered by the header, in CSS pixels. */
  top: () => number;
  onChange: (progress: Progress) => void;
  onEnd: (progress: Progress) => void;
}

interface Ending {
  title: string;
  picture: string;
  message: string;
  verse: string;
}

/** Everything the page needs to present an adventure game. Pictures are paths for `gamePicture`. */
export interface Adventure {
  title: string;
  background: string;
  /** Hearts at the start; 0 for games nobody loses. */
  hearts: number;
  /** Keeps the game in an upright strip on wide screens. */
  upright?: boolean;
  picture: string;
  message: string;
  steps: { image: string; text: string }[];
  win: Ending;
  lose?: Ending;
  start: (host: HTMLElement, options: AdventureOptions) => Promise<GameHandle>;
}
