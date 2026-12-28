# Arrastar módulos com "Todos os cursos" selecionado

## O que muda para você

Na tela **Módulos** do painel, a alça de arrastar passa a funcionar também com **"Todos os cursos"** no filtro, sem precisar escolher um curso antes.

- Com "Todos os cursos", a lista passa a aparecer **agrupada por curso** (na ordem dos cursos) e, dentro de cada curso, na ordem dos módulos. Hoje ela mistura módulos de cursos diferentes pela posição, o que tornaria o arrastar confuso.
- Você arrasta um módulo para cima ou para baixo **dentro do curso dele**. A ordem é salva ao soltar e vale no app.
- Se soltar o módulo em cima de um módulo de **outro curso**, nada muda e aparece um aviso curto ("Arraste dentro do mesmo curso"). Para trocar um módulo de curso, continua sendo pelo botão de editar.
- O aviso "Escolha um curso no filtro para arrastar..." sai da tela.
- Com um curso escolhido no filtro, tudo continua como está.

As telas de Aulas e Materiais não mudam.

## Detalhes técnicos

- `src/lib/admin/ordem.ts`: nova função pura `moverNoGrupo(lista, de, para, grupoDe)` que devolve `null` quando origem e destino são de grupos diferentes; caso contrário devolve só os itens daquele grupo já na nova ordem (para renumerar 1..n apenas esse grupo). Teste em `ordem.test.ts`: mover dentro do curso renumera só aquele curso; soltar em outro curso devolve `null`; módulos de outros cursos mantêm a posição.
- `src/hooks/useOrdemAdmin.ts`: `useReordenar` ganha um parâmetro opcional `grupoDe`. Com ele, usa `moverNoGrupo`, grava só as linhas alteradas do grupo, e a atualização otimista troca no cache apenas os itens desse grupo, mantendo os demais; se devolver `null`, mostra o aviso e não grava. Sem o parâmetro, o comportamento atual é mantido (Cursos, Aulas, Materiais).
- `src/pages/admin/plataforma/ModulesManager.tsx`:
  - com filtro "all", ordenar a lista com `ordenarPorGrupo(modules, courses.map(c => c.id), m => m.course_id)` (já existe em `src/lib/admin/filtro.ts`);
  - passar `grupoDe: m => m.course_id` ao `useReordenar`;
  - remover `disabled` do `SortableList` e o parágrafo de aviso.
- Sem mudança no banco: usa a coluna `display_order` de `course_modules` que já existe.

## Conferência

- Rodar os testes de `src/lib/admin` e conferir a compilação.
- O arrastar dentro do painel exige login de administrador; vale você testar no preview.
