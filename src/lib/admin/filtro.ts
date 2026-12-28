// Regra dos filtros em cascata do painel (curso → módulo → aula).
// Puro: sem banco e sem React, para poder ser testado.

/**
 * Diz quais grupos a lista deve mostrar.
 * - um grupo escolhido: só ele;
 * - "Todos" com um filtro acima ativo (ex.: curso escolhido): todos os grupos visíveis no seletor;
 * - "Todos" sem filtro acima: `null`, ou seja, sem filtro.
 */
export function idsDoFiltro(
  escolhido: string,
  filtroAcimaAtivo: boolean,
  gruposVisiveis: { id: string }[] | undefined,
): string[] | null {
  if (escolhido !== "all") return [escolhido];
  if (!filtroAcimaAtivo) return null;
  return (gruposVisiveis ?? []).map((grupo) => grupo.id);
}

/** Ordena pela posição do grupo (na ordem recebida) e, dentro dele, pela posição do item. */
export function ordenarPorGrupo<T extends { display_order: number }>(
  itens: T[],
  ordemDosGrupos: string[],
  grupoDe: (item: T) => string,
): T[] {
  const posicao = new Map(ordemDosGrupos.map((id, indice) => [id, indice]));
  return itens
    .slice()
    .sort(
      (a, b) =>
        (posicao.get(grupoDe(a)) ?? 0) - (posicao.get(grupoDe(b)) ?? 0) ||
        a.display_order - b.display_order,
    );
}
