import { describe, expect, it } from "vitest";
import { makePieces, PIECE_OPTIONS, shuffled, traySlots } from "./pieces";
import { slug } from "../slug";
import { bibleScenes } from "./scenes";

describe("quebra-cabeça", () => {
  it.each(PIECE_OPTIONS.map((option) => Math.sqrt(option.value)))("each tab fits the neighbour (%i por lado)", (n) => {
    const pieces = makePieces(n);
    expect(pieces).toHaveLength(n * n);
    const at = (row: number, col: number) => pieces[row * n + col];
    for (const { row, col, top, right, bottom, left } of pieces) {
      expect(top === 0).toBe(row === 0);
      expect(left === 0).toBe(col === 0);
      expect(right === 0).toBe(col === n - 1);
      expect(bottom === 0).toBe(row === n - 1);
      if (col < n - 1) expect(right + at(row, col + 1).left).toBe(0);
      if (row < n - 1) expect(bottom + at(row + 1, col).top).toBe(0);
    }
  });

  it("shuffles without losing pieces", () => {
    expect(shuffled(25).sort((a, b) => a - b)).toEqual(Array.from({ length: 25 }, (_, i) => i));
  });

  it("always has room for every piece in the tray", () => {
    for (const [w, h] of [[296, 180], [366, 380], [450, 700]]) {
      const { cols, rows, size } = traySlots(25, w, h);
      expect(cols * rows).toBeGreaterThanOrEqual(25);
      expect(cols * size).toBeLessThanOrEqual(w + 0.01);
      expect(rows * size).toBeLessThanOrEqual(h + 0.01);
    }
  });

  it("finds the picture and the lesson by the title", () => {
    expect(slug("A Criação de Adão")).toBe("a-criacao-de-adao");
    expect(bibleScenes().length).toBeGreaterThan(0);
    for (const scene of bibleScenes()) expect(scene.lesson).not.toBe("");
  });
});
