# Filtro de curso nas telas de Aulas e Materiais do painel

## O que encontrei
- Na tela de Aulas, o filtro de curso só reduz as opções do seletor "Módulo". A lista de aulas é buscada apenas pelo módulo escolhido; com "Todos os módulos", ela traz as aulas de todos os cursos, mesmo com "Bíblia Falada" selecionado.
- A tela de Materiais tem o mesmo comportamento: com "Todos os módulos" ou "Todas as aulas", o curso escolhido é ignorado na lista.

## O que vou fazer
1. **Aulas**: com um curso escolhido e "Todos os módulos", mostrar somente as aulas dos módulos daquele curso, agrupadas na ordem dos módulos (Gênesis, Êxodo, ... Rute) e, dentro de cada um, na ordem das aulas.
2. **Materiais**: aplicar a mesma regra em cascata — o seletor "Aula" e a lista passam a respeitar o curso e o módulo escolhidos.
3. Com "Todos os cursos", tudo continua como hoje.
4. Arrastar para organizar continua ativo só com um módulo (ou aula) específico escolhido, porque a ordem é separada por grupo; o aviso da tela continua explicando isso.
5. Conferir a compilação e um teste automático da regra que decide quais módulos/aulas entram no filtro.

## Detalhes técnicos
- `src/pages/admin/plataforma/LessonsManager.tsx`: incluir `selectedCourse` e os ids dos módulos na `queryKey` de `admin-lessons`; quando `selectedModule === "all"` e `selectedCourse !== "all"`, filtrar com `.in("module_id", idsDosModulos)` (lista vazia devolve nenhuma aula, sem consultar) e esperar os módulos carregarem (`enabled`). Ordenar o resultado no cliente pela posição do módulo e depois por `display_order`. Ajustar a chave passada a `useReordenar`.
- `src/pages/admin/plataforma/MaterialsManager.tsx`: mesma lógica para `admin-lessons-select` (por módulos do curso) e `admin-materials` (por aulas visíveis).
- Novo helper puro em `src/lib/admin/filtro.ts` (com vitest) que devolve os ids do grupo a filtrar ou `null` para "sem filtro".
- Nenhuma mudança no banco nem nas páginas do app.
