# Plano: Figurinhas, Primeira Comunhão/Crisma e Calendário Litúrgico

## 1. Aba "Figurinhas" em Minha Jornada (Perfil)
- Nova aba "Figurinhas" ao lado de Conquistas, Atividades, Devocionais e Anotações.
- Álbum de 30 santos em ilustração 2D (Nossa Senhora, São José, São Francisco, Santa Teresinha, São Miguel, Carlo Acutis...).
- Figurinhas bloqueadas aparecem em silhueta cinza com a dica de como ganhar ("Reze o terço 3 dias", "Termine 5 aulas", "Acerte um quiz inteiro").
- Ao tocar numa figurinha liberada: card com a imagem grande, uma história curta e o dia de festa do santo.
- Contador "12 de 30 figurinhas" no topo da aba.
- Ganho automático com base no que o app já registra (terço, aulas, quizzes, devocionais, dias seguidos).
- Quando ganhar uma figurinha, ela aparece na tela em qualquer página: surge girando e crescendo do centro, com brilho e confete colorido, o nome do santo e os botões "Ver no álbum" e "Continuar". Se ganhar várias de uma vez, elas aparecem uma depois da outra.

## 2. Nova página "Primeira Comunhão e Crisma"
- Página no menu Mais, com vídeo de topo e duas trilhas em SPLIT_BAR: Primeira Comunhão | Crisma.
- Cada trilha tem etapas em ordem (ex.: Quem é Jesus, Os Sacramentos, A Missa, Os Mandamentos, Confissão, O Grande Dia); a próxima abre quando a anterior termina.
- Cada etapa: texto curto para a criança, dica para os pais, oração e um quiz de 5 perguntas.
- Ao concluir a trilha: certificado com o nome da criança, igual aos certificados dos cursos.
- Progresso salvo na conta.
- Conteúdo escrito por mim seguindo o Catecismo, para revisão de vocês antes de divulgar.

## 3. Calendário Litúrgico (como eu faria)
- Faixa no topo da home e da Liturgia com o tempo atual e sua cor: "Advento · 1ª semana" em roxo, por exemplo.
- Nova aba "Calendário" na página Liturgia: o mês em grade com bolinhas na cor litúrgica de cada dia e as festas destacadas (Natal, Imaculada Conceição, Nossa Senhora Aparecida); tocar num dia abre a liturgia daquele dia.
- Conteúdo especial por tempo:
  - Advento: Coroa do Advento virtual, em que a família acende uma vela por semana, com oração.
  - Natal: presépio para montar peça por peça.
  - Quaresma: caminho de 40 dias com um pequeno sacrifício ou boa ação por dia.
  - Páscoa: Via-Sacra infantil na Semana Santa.
- As datas são calculadas no próprio app (Páscoa, Advento etc.), sem depender de serviço externo.

## Ordem sugerida
1. Calendário com a Coroa do Advento (aproveita dezembro)
2. Figurinhas
3. Primeira Comunhão e Crisma

## Detalhes técnicos
- Figurinhas: catálogo fixo em `src/lib/figurinhas/` (id, santo, regra de desbloqueio), regras testadas com vitest; tabela `user_stickers` (user_id, sticker_id, unlocked_at; RLS própria) preenchida ao abrir a aba, comparando com user_progress, rosary_sessions, free_lesson_views/progresso de aulas e quizzes. Verificação logo após o terço, aula, quiz ou devocional terminar (não só ao abrir a aba); revelação global montada no layout protegido, animação com framer-motion e confete com canvas-confetti, respeitando prefers-reduced-motion. Imagens 2D geradas e salvas em `src/assets/figurinhas/`.
- Sacramentos: rota `/sacramentos`, conteúdo em `src/lib/sacramentos/` (TS), tabela `sacrament_progress` (user_id, track, step, quiz_score, completed_at; RLS própria); certificado reaproveita o gerador atual.
- Calendário: `src/lib/liturgia/calendario.ts` (cálculo da Páscoa, Advento, Quaresma, tempo comum, cor do dia) com testes; a cor real vem de `daily_liturgy` quando já em cache; Coroa do Advento guarda as velas acesas em tabela `advent_wreath` (user_id, year, week).
- Itens novos no menu Mais com imagens 2D, seguindo o padrão visual (BubbleSection, SPLIT_BAR, container max-w-[58rem]).
