import { describe, expect, it } from "vitest";
import { idsDoFiltro, ordenarPorGrupo } from "./filtro";

describe("filtros em cascata do painel", () => {
  const modulosDoCurso = [{ id: "genesis" }, { id: "rute" }];

  it("curso escolhido com 'Todos os módulos' mostra só os módulos desse curso", () => {
    expect(idsDoFiltro("all", true, modulosDoCurso)).toEqual(["genesis", "rute"]);
  });

  it("curso sem módulos não mostra nada, em vez de mostrar tudo", () => {
    expect(idsDoFiltro("all", true, [])).toEqual([]);
    expect(idsDoFiltro("all", true, undefined)).toEqual([]);
  });

  it("módulo escolhido mostra só ele; 'Todos' em tudo não filtra", () => {
    expect(idsDoFiltro("rute", true, modulosDoCurso)).toEqual(["rute"]);
    expect(idsDoFiltro("all", false, modulosDoCurso)).toBeNull();
  });

  it("lista as aulas na ordem dos módulos e depois na ordem das aulas", () => {
    const aulas = [
      { id: "rute-1", module_id: "rute", display_order: 1 },
      { id: "gen-2", module_id: "genesis", display_order: 2 },
      { id: "gen-1", module_id: "genesis", display_order: 1 },
    ];
    expect(ordenarPorGrupo(aulas, ["genesis", "rute"], (a) => a.module_id).map((a) => a.id)).toEqual([
      "gen-1",
      "gen-2",
      "rute-1",
    ]);
  });
});
