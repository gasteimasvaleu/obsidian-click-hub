import { describe, expect, it } from "vitest";
import { deal, fullRows, memoryPoints, PAIR_OPTIONS, pairsFromAdmin, saintPairs } from "./memory";

describe("jogo da memória", () => {
  it.each(PAIR_OPTIONS)("deals two cards of each pair ($title)", ({ value }) => {
    const { pairs, cards } = deal(saintPairs(), value);
    expect(new Set(pairs.map((pair) => pair.name)).size).toBe(value);
    expect(new Set(cards.map((card) => card.id)).size).toBe(value * 2);
    pairs.forEach((_, pair) => expect(cards.filter((card) => card.pair === pair)).toHaveLength(2));
  });

  it.each([[296, 390], [366, 640], [796, 980], [1156, 620]])("fills every row and fits in %i × %i", (width, height) => {
    for (const { value } of PAIR_OPTIONS) {
      const { cols, width: card } = fullRows(value * 2, width, height, 0.82);
      expect((value * 2) % cols).toBe(0);
      expect(card).toBeGreaterThan(48);
      expect(card * cols).toBeLessThanOrEqual(width);
      expect((card / 0.82) * ((value * 2) / cols)).toBeLessThanOrEqual(height);
    }
  });

  it("has a picture and a story for every saint", () => {
    for (const pair of saintPairs()) {
      expect(pair.image).not.toBe("");
      expect(pair.text).not.toBe("");
    }
  });

  it("uses the name on the card while there is no picture", () => {
    expect(pairsFromAdmin([{ card1: "Nome Sem Figura", card2: "Texto" }])).toEqual([{ name: "Nome Sem Figura", text: "Texto", image: "", full: true }]);
    expect(pairsFromAdmin([{ card1: "Árvore do Conhecimento", card2: "Texto" }])[0].image).not.toBe("");
  });

  it("gives more points for more pairs and fewer attempts", () => {
    expect([memoryPoints(12, 12), memoryPoints(12, 18), memoryPoints(12, 24), memoryPoints(12, 40)]).toEqual([80, 60, 50, 40]);
    expect(memoryPoints(6, 30)).toBe(20);
    for (const { value } of PAIR_OPTIONS) expect(Number.isInteger(memoryPoints(value, value + 1))).toBe(true);
  });
});
