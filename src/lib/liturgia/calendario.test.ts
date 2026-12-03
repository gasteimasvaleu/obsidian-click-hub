import { describe, it, expect } from "vitest";
import { pascoa, adventoInicio, diaLiturgico, batismoDoSenhor } from "./calendario";

const D = (s: string) => new Date(`${s}T12:00:00`);
const iso = (d: Date) => d.toLocaleDateString("sv-SE");

describe("calendário litúrgico", () => {
  it("calcula a Páscoa", () => {
    expect(iso(pascoa(2025))).toBe("2025-04-20");
    expect(iso(pascoa(2026))).toBe("2026-04-05");
    expect(iso(pascoa(2027))).toBe("2027-03-28");
  });
  it("calcula o 1º domingo do Advento", () => {
    expect(iso(adventoInicio(2025))).toBe("2025-11-30");
    expect(iso(adventoInicio(2026))).toBe("2026-11-29");
  });
  it("Advento é roxo e o 3º domingo é rosa", () => {
    expect(diaLiturgico(D("2026-12-03"))).toMatchObject({ tempo: "Advento", semana: 1, cor: "roxo" });
    expect(diaLiturgico(D("2026-12-13"))).toMatchObject({ semana: 3, cor: "rosa" });
  });
  it("Imaculada Conceição é branca no Advento", () => {
    expect(diaLiturgico(D("2026-12-08"))).toMatchObject({ festa: "Imaculada Conceição", cor: "branco" });
  });
  it("Quaresma, Sexta da Paixão e Pentecostes", () => {
    expect(diaLiturgico(D("2026-02-18"))).toMatchObject({ tempo: "Quaresma", festa: "Quarta-feira de Cinzas", cor: "roxo" });
    expect(diaLiturgico(D("2026-04-03"))).toMatchObject({ festa: "Sexta-feira da Paixão", cor: "vermelho" });
    expect(diaLiturgico(D("2026-05-24"))).toMatchObject({ festa: "Pentecostes", cor: "vermelho" });
  });
  it("Natal vai até o Batismo do Senhor, depois Tempo Comum verde", () => {
    expect(iso(batismoDoSenhor(2027))).toBe("2027-01-10");
    expect(diaLiturgico(D("2027-01-10")).tempo).toBe("Natal");
    expect(diaLiturgico(D("2027-01-11"))).toMatchObject({ tempo: "Tempo Comum", cor: "verde" });
  });
});
