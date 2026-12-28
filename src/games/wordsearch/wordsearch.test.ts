import { describe, expect, it } from "vitest";
import { buildWordSearch, LEVELS, lineBetween, toLetters, wordAt } from "./wordsearch";

const CREATION = ["DEUS", "CRIOU", "CÉU", "TERRA", "LUZ", "TREVAS", "DIA", "NOITE", "ÁGUA", "SECO", "PLANTAS", "ANIMAIS", "SOL", "LUA", "HOMEM"];

describe("caça-palavras", () => {
  it.each(LEVELS)("hides every word of the level ($title)", (level) => {
    for (let i = 0; i < 40; i++) {
      const puzzle = buildWordSearch(CREATION, level);
      expect(puzzle.words).toHaveLength(level.words);
      expect(puzzle.size).toBe(level.value);
      expect(puzzle.grid.flat().every((letter) => /^[A-Z]$/.test(letter))).toBe(true);
      for (const word of puzzle.words) {
        const line = lineBetween(word.cells[0], word.cells.at(-1), puzzle.size);
        expect(line).toEqual(word.cells);
        expect(wordAt(puzzle, line)).toBe(word);
        expect(wordAt(puzzle, [...line].reverse())).toBe(word);
      }
    }
  });

  it("takes accents and spaces out only in the grid", () => {
    expect(toLetters("Árvore da Ciência")).toBe("ARVOREDACIENCIA");
    const puzzle = buildWordSearch(["Céu"], LEVELS[0]);
    expect(puzzle.words[0]).toMatchObject({ label: "CÉU", letters: "CEU" });
  });

  it("grows the grid for a word longer than it", () => {
    expect(buildWordSearch(["Nabucodonosor"], LEVELS[0]).size).toBe(13);
  });

  it("follows the closest of the 8 directions and stays inside", () => {
    expect(lineBetween({ row: 2, col: 2 }, { row: 3, col: 6 }, 8).at(-1)).toEqual({ row: 2, col: 6 });
    expect(lineBetween({ row: 5, col: 1 }, { row: 1, col: 4 }, 8).at(-1)).toEqual({ row: 1, col: 5 });
    expect(lineBetween({ row: 1, col: 6 }, { row: 7, col: 3 }, 8).every(({ row, col }) => row < 8 && col >= 0)).toBe(true);
    expect(lineBetween({ row: 1, col: 1 }, { row: 1, col: 1 }, 8)).toHaveLength(1);
  });
});
