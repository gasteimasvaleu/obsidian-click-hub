import { useQueryClient, type QueryKey } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { moverItem, moverNoGrupo, posicoesAlteradas, proximaPosicao, type ItemOrdenado } from "@/lib/admin/ordem";

type TabelaOrdenada = "courses" | "course_modules" | "module_lessons" | "lesson_materials";

/** Posição para uma nova publicação: depois da última do mesmo grupo (curso, módulo ou aula). */
export async function proximaPosicaoNoBanco(
  tabela: TabelaOrdenada,
  grupo?: { coluna: string; id: string },
): Promise<number> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let consulta: any = supabase
    .from(tabela as "courses")
    .select("display_order")
    .order("display_order", { ascending: false })
    .limit(1);
  if (grupo) consulta = consulta.eq(grupo.coluna, grupo.id);
  const { data, error } = await consulta;
  if (error) throw error;
  return proximaPosicao(data ?? []);
}

/**
 * Salva a nova ordem depois de arrastar: mostra na hora, grava só as linhas que mudaram
 * e volta ao que era se a gravação falhar.
 * Com `grupoDe`, a lista pode mostrar vários grupos juntos: o item só muda de lugar dentro
 * do seu grupo, e só esse grupo é renumerado.
 */
export function useReordenar<T extends ItemOrdenado>(
  tabela: TabelaOrdenada,
  chaveDaLista: QueryKey,
  chavesParaAtualizar: string[],
  grupoDe?: (item: T) => string,
) {
  const queryClient = useQueryClient();

  return async (itens: T[], de: number, para: number) => {
    const nova = grupoDe ? moverNoGrupo(itens, de, para, grupoDe) : moverItem(itens, de, para);
    if (!nova) {
      toast.info("Arraste dentro do mesmo curso.");
      return;
    }
    const mudancas = posicoesAlteradas(nova);
    if (mudancas.length === 0) return;

    const anterior = queryClient.getQueryData(chaveDaLista);
    if (grupoDe) {
      // A tela ordena por grupo e posição: basta trocar a posição de quem mudou.
      const novaPosicao = new Map(mudancas.map((m) => [m.id, m.display_order]));
      queryClient.setQueryData(chaveDaLista, (atual: T[] | undefined) =>
        atual?.map((item) =>
          novaPosicao.has(item.id) ? { ...item, display_order: novaPosicao.get(item.id) } : item,
        ),
      );
    } else {
      queryClient.setQueryData(
        chaveDaLista,
        nova.map((item, indice) => ({ ...item, display_order: indice + 1 })),
      );
    }

    const resultados = await Promise.all(
      mudancas.map((m) =>
        supabase
          .from(tabela as "courses")
          .update({ display_order: m.display_order })
          .eq("id", m.id),
      ),
    );
    const falha = resultados.find((r) => r.error);
    if (falha?.error) {
      queryClient.setQueryData(chaveDaLista, anterior);
      toast.error("Não foi possível salvar a ordem: " + falha.error.message);
    } else {
      toast.success("Ordem salva!");
    }
    chavesParaAtualizar.forEach((chave) => queryClient.invalidateQueries({ queryKey: [chave] }));
  };
}
