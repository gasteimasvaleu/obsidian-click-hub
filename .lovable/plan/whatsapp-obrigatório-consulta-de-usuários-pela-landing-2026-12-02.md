# WhatsApp obrigatório + consulta de usuários pela landing

## Achado importante (confirmado no banco)
- 124 contas no app, mas só 20 linhas em `subscribers` (5 ativas). 121 contas não têm linha nenhuma.
- A RPC `update_my_whatsapp` só atualiza linhas com `subscription_status = 'active'`. Do jeito que está, o número de quase todos os usuários não seria salvo em lugar nenhum.

## 1) Ajuste na RPC `update_my_whatsapp` (migration)
- Continua com a mesma assinatura e as mesmas validações (só dígitos, até 20).
- Passa a atualizar a linha do usuário em qualquer status (por `user_id` ou e-mail).
- Se não existir linha, cria uma com `subscription_status = 'pending'`, e-mail e nome do usuário e o telefone. `pending` não libera nada pago (o acesso continua exigindo `active`).
- `whatsapp_optin` só muda quando `_optin` vier preenchido; a tela envia só o telefone, então o devocional não é ligado.
- Nova RPC `my_phone_status()` → boolean: diz se o usuário logado já tem telefone, sem expor a linha.

## 2) Tela "Qual o seu WhatsApp?"
- Novo componente `WhatsAppGate` envolvendo as rotas logadas (dentro do `ProtectedRoute`), então vale para e-mail, Google, Apple e contas antigas no próximo acesso.
- Se `my_phone_status()` for falso, mostra a tela em tela cheia, sem botão de pular nem de voltar, no padrão visual do app (BubbleSection, título 900 com gradiente na última palavra).
- Campo com máscara (83) 99999-9999, texto "Usamos para enviar conteúdos do BíbliaToon. Você pode sair quando quiser."
- Validação: DDD (2 dígitos) + 8 ou 9 dígitos (10 ou 11 no total). Salva `55` + dígitos via RPC (ex.: 5583999999999).
- Lógica de máscara/normalização em `src/lib/whatsapp/phone.ts` com teste vitest (10 e 11 dígitos aceitos, 9 e 12 recusados, saída com 55).

## 3) Edge Function `verificar-usuarios-app`
- POST, sem JWT; header `x-lookup-secret` comparado ao segredo `APP_LOOKUP_SECRET` (comparação em tempo constante). Diferente ou ausente → 401.
- Body validado com Zod: `{ phones: string[] }`, 1 a 500 itens.
- Chave de comparação: remove não dígitos, tira o 55 inicial, pega DDD (2 primeiros) + últimos 8 dígitos. Casa com e sem o 9 extra.
- Busca `subscribers.phone` não vazios com service role (só dentro da função), monta o conjunto de chaves e responde `{ "encontrados": [...] }` com os números originais da entrada.
- Logs só com contagens, nunca telefones. CORS incluso.
- Função de chave em arquivo próprio com teste Deno.

## 4) Segredo
- Pedir `APP_LOOKUP_SECRET` com o formulário seguro (botão Gerar), para você copiar o mesmo valor na landing.

## 5) Testes
- Criar usuário de teste sem telefone (cadastro normal pela tela de login, sem mexer em auth.users) e confirmar no navegador que a tela aparece e não dá para pular; salvar um número e ver a home.
- Chamar a função sem header (espera 401), com header e um número existente + um inexistente (espera só o existente).
- Ao final, apagar a linha de teste em `subscribers` e informar a conta de teste para você remover se quiser.

## Detalhes técnicos
- Arquivos: migration nova, `src/components/WhatsAppGate.tsx`, `src/lib/whatsapp/phone.ts` (+ teste), uso no `ProtectedRoute`/App, `supabase/functions/verificar-usuarios-app/index.ts` (+ `key.ts`, `key_test.ts`).
- Regra no AGENTS.md: telefone de todo usuário mora em `subscribers.phone` (linha `pending` para quem não assina).
- Para chegar ao app do celular: publicar build Web no Appflow, canal Production.
