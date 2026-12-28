export interface Cell {
  row: number;
  col: number;
}

export interface HiddenWord {
  /** As written in the list, with accents. */
  label: string;
  /** As written in the grid: capital letters without accents. */
  letters: string;
  cells: Cell[];
}

export interface WordSearch {
  size: number;
  grid: string[][];
  words: HiddenWord[];
}

const ACROSS = [{ dr: 0, dc: 1 }, { dr: 1, dc: 0 }];
const DIAGONAL = [{ dr: 1, dc: 1 }, { dr: -1, dc: 1 }];

export const LEVELS = [
  { value: 8, title: "8 × 8", label: "Fácil", words: 6, directions: ACROSS, points: 20 },
  { value: 10, title: "10 × 10", label: "Médio", words: 10, directions: [...ACROSS, ...DIAGONAL], points: 35 },
  { value: 12, title: "12 × 12", label: "Difícil", words: 15, directions: [...ACROSS, ...DIAGONAL], points: 50 },
] as const;

export type Level = (typeof LEVELS)[number];

export const toLetters = (word: string) => word.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().replace(/[^A-Z]/g, "");

/** Common letters of Portuguese, so the filling looks like the words. */
const FILLING = "AAAAEEEEOOOIIUSRNDMTCLPVGHQBFZJX";

const pick = <T,>(list: readonly T[], random: () => number) => list[Math.floor(random() * list.length)];

function tryBuild(words: { label: string; letters: string }[], size: number, level: Level, random: () => number): WordSearch | null {
  const grid = Array.from({ length: size }, () => Array<string>(size).fill(""));
  const placed: HiddenWord[] = [];
  for (const word of words) {
    // Every place where it fits, so a word is never left out by bad luck.
    const places: Cell[][] = [];
    for (const { dr, dc } of level.directions) {
      for (let row = 0; row < size; row++) {
        for (let col = 0; col < size; col++) {
          const cells = Array.from(word.letters, (_, i) => ({ row: row + dr * i, col: col + dc * i }));
          if (cells.every((cell, i) => ["", word.letters[i]].includes(grid[cell.row]?.[cell.col] ?? "#"))) places.push(cells);
        }
      }
    }
    if (!places.length) return null;
    const cells = pick(places, random);
    cells.forEach((cell, i) => { grid[cell.row][cell.col] = word.letters[i]; });
    placed.push({ ...word, cells });
  }
  return { size, words: placed, grid: grid.map((row) => row.map((letter) => letter || pick([...FILLING], random))) };
}

/** Hides as many words of the list as the level asks, always all of them; the grid grows if it needs to. */
export function buildWordSearch(list: string[], level: Level, random: () => number = Math.random): WordSearch {
  const all = list
    .map((label) => ({ label: label.toUpperCase(), letters: toLetters(label) }))
    .filter(({ letters }, i, every) => letters.length > 1 && every.findIndex((other) => other.letters === letters) === i);
  const short = all.filter(({ letters }) => letters.length <= level.value);
  const chosen = (short.length ? short : all).map((word) => ({ word, order: random() })).sort((a, b) => a.order - b.order)
    .slice(0, level.words).map(({ word }) => word)
    .sort((a, b) => b.letters.length - a.letters.length);
  for (let size: number = level.value; ; size++) {
    for (let attempt = 0; attempt < 20; attempt++) {
      const built = tryBuild(chosen, size, level, random);
      if (built) return built;
    }
  }
}

/** Straight line of cells from `start` in the one of the 8 directions closest to `end`. */
export function lineBetween(start: Cell, end: Cell, size: number): Cell[] {
  const dr = end.row - start.row;
  const dc = end.col - start.col;
  const turn = Math.round(Math.atan2(dr, dc) / (Math.PI / 4)) * (Math.PI / 4);
  const stepRow = Math.round(Math.sin(turn));
  const stepCol = Math.round(Math.cos(turn));
  const length = Math.max(Math.abs(dr), Math.abs(dc));
  const cells = Array.from({ length: length + 1 }, (_, i) => ({ row: start.row + stepRow * i, col: start.col + stepCol * i }));
  return cells.filter(({ row, col }) => row >= 0 && col >= 0 && row < size && col < size);
}

/** The hidden word written by these cells, in either direction. */
export function wordAt({ grid, words }: WordSearch, cells: Cell[]): HiddenWord | undefined {
  const text = cells.map(({ row, col }) => grid[row][col]).join("");
  const back = [...text].reverse().join("");
  return words.find(({ letters }) => letters === text || letters === back);
}
