import { describe, expect, it } from "vitest";
import { moverItem, moverNoGrupo, posicoesAlteradas, proximaPosicao } from "./ordem";

describe("ordem das publicações no painel", () => {
  it("uma nova publicação entra por último, mesmo com posições puladas", () => {
    // Caso real: Josué 6, Juízes 57 — a próxima tem de vir depois de Juízes.
    expect(proximaPosicao([{ display_order: 6 }, { display_order: 57 }])).toBe(58);
    expect(proximaPosicao([])).toBe(1);
  });

  it("arrastar move o item para a posição solta e mantém os outros na sequência", () => {
    expect(moverItem(["a", "b", "c", "d"], 3, 1)).toEqual(["a", "d", "b", "c"]);
    expect(moverItem(["a", "b", "c", "d"], 0, 2)).toEqual(["b", "c", "a", "d"]);
  });

  it("soltar no mesmo lugar ou fora da lista não muda nada", () => {
    const lista = ["a", "b", "c"];
    expect(moverItem(lista, 1, 1)).toEqual(lista);
    expect(moverItem(lista, 1, 9)).toEqual(lista);
  });

  it("salva só as posições que mudaram, renumerando de 1 a n", () => {
    const josue = { id: "josue", display_order: 6 };
    const rute = { id: "rute", display_order: 8 };
    const juizes = { id: "juizes", display_order: 57 };
    const nova = moverItem([josue, rute, juizes], 2, 1);
    expect(posicoesAlteradas(nova)).toEqual([
      { id: "josue", display_order: 1 },
      { id: "juizes", display_order: 2 },
      { id: "rute", display_order: 3 },
    ]);
    expect(
      posicoesAlteradas([
        { id: "a", display_order: 1 },
        { id: "b", display_order: 2 },
      ]),
    ).toEqual([]);
  });

  describe("lista com módulos de vários cursos", () => {
    const lista = [
      { id: "genesis", curso: "falada", display_order: 1 },
      { id: "exodo", curso: "falada", display_order: 2 },
      { id: "levitico", curso: "falada", display_order: 3 },
      { id: "intro", curso: "catequese", display_order: 1 },
      { id: "credo", curso: "catequese", display_order: 2 },
    ];
    const cursoDe = (item: (typeof lista)[number]) => item.curso;

    it("arrastar dentro do curso renumera só os módulos desse curso", () => {
      const grupo = moverNoGrupo(lista, 2, 0, cursoDe);
      expect(grupo?.map((item) => item.id)).toEqual(["levitico", "genesis", "exodo"]);
      expect(posicoesAlteradas(grupo ?? [])).toEqual([
        { id: "levitico", display_order: 1 },
        { id: "genesis", display_order: 2 },
        { id: "exodo", display_order: 3 },
      ]);
    });

    it("o segundo curso continua numerado a partir de 1", () => {
      const grupo = moverNoGrupo(lista, 4, 3, cursoDe);
      expect(posicoesAlteradas(grupo ?? [])).toEqual([
        { id: "credo", display_order: 1 },
        { id: "intro", display_order: 2 },
      ]);
    });

    it("soltar em cima de um módulo de outro curso não muda nada", () => {
      expect(moverNoGrupo(lista, 1, 4, cursoDe)).toBeNull();
      expect(moverNoGrupo(lista, 1, 9, cursoDe)).toBeNull();
    });
  });
});
