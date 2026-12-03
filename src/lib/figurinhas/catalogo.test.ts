import { describe, it, expect } from "vitest";
import { FIGURINHAS, novasFigurinhas, type Stats } from "./catalogo";

const zero: Stats = { games: 0, music: 0, coloring: 0, devotionals: 0, chapters: 0, streak: 0, level: 1, rosaries: 0, comunhaoSteps: 0, crismaSteps: 0, adventCandles: 0, stickers: 0 };

describe("figurinhas", () => {
  it("tem 30 figurinhas com ids únicos", () => {
    expect(FIGURINHAS).toHaveLength(30);
    expect(new Set(FIGURINHAS.map((f) => f.id)).size).toBe(30);
  });
  it("conta nova ganha só Nossa Senhora", () => {
    expect(novasFigurinhas(zero, new Set())).toEqual(["nossa-senhora"]);
  });
  it("3 terços liberam São Domingos e Fátima, mas não João Paulo II", () => {
    const n = novasFigurinhas({ ...zero, rosaries: 3 }, new Set(["nossa-senhora"]));
    expect(n).toEqual(["sao-domingos", "nossa-senhora-fatima"]);
  });
  it("não repete figurinha que já tem", () => {
    expect(novasFigurinhas({ ...zero, games: 1 }, new Set(["nossa-senhora", "sao-jose"]))).toEqual([]);
  });
  it("Aparecida chega ao juntar 25", () => {
    const owned = new Set(FIGURINHAS.slice(0, 24).map((f) => f.id));
    const n = novasFigurinhas({ ...zero, games: 1, devotionals: 15 }, owned);
    expect(n).toContain("irma-dulce");
    expect(n).toContain("aparecida");
  });
});
