import { describe, expect, it } from "vitest";
import { diaLiturgico } from "./calendario";
import { iconeDoDia, POR_FESTA } from "./icones";

const dias = Array.from({ length: 365 * 12 + 3 }, (_, i) => diaLiturgico(new Date(2027, 0, 1 + i)));

describe("ícones do ano litúrgico", () => {
  it("toda festa do calendário tem ícone próprio, e todo ícone de festa é usado", () => {
    const festas = new Set(dias.flatMap((l) => (l.festa ? [l.festa] : [])));
    expect([...festas].sort()).toEqual(Object.keys(POR_FESTA).sort());
  });

  it("dia sem festa usa o ícone do tempo", () => {
    expect(iconeDoDia({ tempo: "Quaresma", cor: "roxo" })).toBe("tempo-quaresma");
    expect(iconeDoDia({ tempo: "Tempo Comum", cor: "branco", festa: "Festa nova" })).toBe("tempo-comum");
  });

  it("Epifania e Batismo do Senhor caem nos dias certos", () => {
    const festa = (a: number, d: number) => diaLiturgico(new Date(a, 0, d)).festa;
    expect([festa(2027, 3), festa(2027, 10)]).toEqual(["Epifania do Senhor", "Batismo do Senhor"]);
    // Epifania em 7 ou 8 de janeiro: o Batismo passa para a segunda-feira seguinte.
    expect([festa(2029, 7), festa(2029, 8)]).toEqual(["Epifania do Senhor", "Batismo do Senhor"]);
  });
});
