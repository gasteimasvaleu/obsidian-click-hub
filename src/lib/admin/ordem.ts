// Regras de ordem das listas do painel (cursos, módulos, aulas, materiais).
// Puro: sem banco e sem React, para poder ser testado.

export interface ItemOrdenado {
  id: string;
  display_order: number;
}

/** Tira o item da posição `de` e coloca na posição `para`, sem alterar a lista original. */
export function moverItem<T>(lista: T[], de: number, para: number): T[] {
  if (de === para || de < 0 || para < 0 || de >= lista.length || para >= lista.length) {
    return lista.slice();
  }
  const nova = lista.slice();
  const [item] = nova.splice(de, 1);
  nova.splice(para, 0, item);
  return nova;
}

/**
 * Arrastar numa lista que mostra vários grupos juntos (ex.: módulos de todos os cursos).
 * Devolve só os itens do grupo do item arrastado, já na nova ordem, ou `null` quando
 * ele foi solto em cima de um item de outro grupo.
 */
export function moverNoGrupo<T>(
  lista: T[],
  de: number,
  para: number,
  grupoDe: (item: T) => string,
): T[] | null {
  const origem = lista[de];
  const destino = lista[para];
  if (!origem || !destino) return null;
  const grupo = grupoDe(origem);
  if (grupoDe(destino) !== grupo) return null;
  return moverItem(lista, de, para).filter((item) => grupoDe(item) === grupo);
}

/** Renumera a lista de 1 a n, na ordem em que está, e devolve só quem mudou de posição. */
export function posicoesAlteradas(lista: ItemOrdenado[]): ItemOrdenado[] {
  return lista
    .map((item, indice) => ({ id: item.id, display_order: indice + 1, antes: item.display_order }))
    .filter((item) => item.display_order !== item.antes)
    .map(({ id, display_order }) => ({ id, display_order }));
}

/** Posição de uma nova publicação: sempre depois da maior posição do mesmo grupo. */
export function proximaPosicao(irmaos: { display_order: number }[]): number {
  return irmaos.reduce((maior, item) => Math.max(maior, item.display_order), 0) + 1;
}
