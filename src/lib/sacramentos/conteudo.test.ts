import { describe, it, expect } from "vitest";
import { TRILHAS, aprovado, etapaLiberada } from "./conteudo";

describe("sacramentos", () => {
  it("cada trilha tem 6 etapas com 5 perguntas válidas", () => {
    for (const t of Object.values(TRILHAS)) {
      expect(t.etapas).toHaveLength(6);
      for (const e of t.etapas) {
        expect(e.quiz).toHaveLength(5);
        for (const q of e.quiz) expect(q.correta).toBeGreaterThanOrEqual(0), expect(q.correta).toBeLessThan(4);
      }
    }
  });
  it("aprova com 4 de 5", () => {
    expect(aprovado(4)).toBe(true);
    expect(aprovado(3)).toBe(false);
  });
  it("só abre a próxima etapa depois de concluir a anterior", () => {
    expect(etapaLiberada([], 0)).toBe(true);
    expect(etapaLiberada([], 1)).toBe(false);
    expect(etapaLiberada([0], 1)).toBe(true);
    expect(etapaLiberada([0], 2)).toBe(false);
  });
});
