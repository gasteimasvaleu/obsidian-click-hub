# Ordem das publicações no painel: corrigir "Rute" e arrastar para organizar

## O que encontrei
- No curso "Bíblia Falada", os módulos estão guardados nesta ordem: Gênesis 1, Êxodo 2, Levítico 3, Números 4, Deuteronômio 5, Josué 6, **Rute 8**, **Juízes 57**.
- Por isso Rute aparece antes de Juízes (penúltima). A posição 57 de Juízes veio de uma falha do painel: ao criar um módulo, ele usa "quantidade de itens na lista da tela + 1". Com o filtro em "Todos os cursos", a conta considerou os módulos de todos os cursos.
- A mesma conta é usada ao criar cursos, aulas e materiais, então o problema pode se repetir neles.
- Hoje o painel de cursos, módulos, aulas e materiais não tem nenhum jeito de mudar a ordem depois de criado.

## O que vou fazer
1. **Corrigir a ordem agora**: colocar Juízes na posição 7, ficando Josué, Juízes, Rute (Rute como a última).
2. **Novas publicações sempre no fim**: ao criar um curso, módulo, aula ou material, a posição passa a ser "maior posição existente dentro do mesmo curso/módulo/aula + 1", independente do filtro da tela.
3. **Arrastar para organizar** nas quatro telas do painel (Cursos, Módulos, Aulas, Materiais):
   - uma alça de arrastar no início de cada linha; arrasta com o mouse (e também funciona com toque e teclado);
   - ao soltar, a nova ordem é salva na hora e vale também para o app;
   - se o salvamento falhar, a lista volta à ordem anterior e aparece um aviso;
   - em Módulos, Aulas e Materiais, arrastar só fica ativo quando um curso/módulo/aula específico está escolhido no filtro, porque a ordem é separada por grupo. Com "Todos", aparece um aviso curto pedindo para escolher um.
4. **Conferir**: teste automático da regra de reordenação e da regra "sempre no fim"; conferir a compilação; e confirmar no banco que Rute ficou por último.

## Detalhes técnicos
- Dependências: `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities` (funciona com linhas de tabela, toque e teclado).
- Novo `src/lib/admin/ordem.ts` (puro, com vitest): `moverItem(lista, de, para)`, `posicoesAlteradas(lista)` (devolve só `{id, display_order}` que mudaram, renumerando 1..n) e `proximaPosicao(irmaos)`.
- Novo `src/components/admin/SortableRows.tsx`: `DndContext` + `SortableContext` vertical, `SortableTableRow` com alça (`GripVertical`, lucide — área admin) e prop `disabled`.
- `CoursesManager`, `ModulesManager`, `LessonsManager`, `MaterialsManager`: envolver o `TableBody`, atualização otimista no cache do React Query, gravação com um `update` por linha alterada em `courses` / `course_modules` / `module_lessons` / `lesson_materials`, e `invalidateQueries` ao terminar. Na criação, consultar o maior `display_order` do grupo escolhido no formulário.
- Correção de dados (não é mudança de estrutura): `update course_modules set display_order = 7 where id = '1b9c3a82-4e5d-43ba-b521-eadcb7cd4caa'`. Nenhuma tabela, coluna ou regra de acesso muda.
- Nada muda nas páginas do app: elas já ordenam por `display_order`.

## Ideias opcionais (fora deste plano)
- Levar o mesmo arrastar para Destaques da Home, Orações, Colorir e Carrosséis, que hoje usam um campo numérico de ordem.
