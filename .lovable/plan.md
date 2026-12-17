# Destravar a tela "Nova figurinha" para quem acabou de entrar

## O que está acontecendo
Quem entra no app pela primeira vez ganha na hora a figurinha de Nossa Senhora. Essa mesma pessoa ainda não informou o WhatsApp, então a tela "Qual o seu WhatsApp?" também aparece.

As duas telas abrem juntas. A da figurinha fica por cima e esconde a do WhatsApp. Só que, enquanto o WhatsApp não é informado, o app bloqueia os toques em tudo o que está atrás da tela do WhatsApp, e a figurinha foi colocada justamente nessa parte bloqueada. Resultado: os botões "Continuar" e "Ver no álbum" aparecem, mas não respondem, e a pessoa não consegue sair. Fechar e abrir o app não resolve, porque as duas telas voltam.

Isso atinge todo usuário novo, e quem já tinha conta mas ainda não informou o WhatsApp.

## O que vou mudar
1. A figurinha nova só aparece depois que o WhatsApp foi informado. Primeiro a pessoa vê "Qual o seu WhatsApp?", salva, e em seguida a figurinha surge com o confete, já com os botões funcionando.
2. Para quem já está preso hoje: assim que a correção chegar ao celular, a tela do WhatsApp aparece no lugar da figurinha travada; depois de salvar, a figurinha aparece normalmente.

Nada muda nas regras das figurinhas, no álbum nem na tela do WhatsApp em si.

## Como vou conferir
- Entrar com uma conta de teste sem WhatsApp: deve aparecer só a tela do WhatsApp; depois de salvar, a figurinha aparece e "Continuar" fecha a tela.
- Entrar com uma conta que já tem WhatsApp e uma figurinha nova: a figurinha aparece e fecha normalmente.

## Depois da correção
Para chegar aos celulares, é preciso publicar um build Web novo no Appflow, canal Production. Quem está travado deve fechar o app por completo e abrir de novo depois disso.

## Detalhes técnicos
- `src/components/admin/ProtectedRoute.tsx:40` monta `<StickerReveal />` como filho de `WhatsAppGate`.
- `src/components/WhatsAppGate.tsx`, quando `status === "needed"`, embrulha os filhos em `<div aria-hidden inert>`. O `StickerReveal` (`fixed inset-0 z-[10000]`) fica dentro desse `inert` e acima do formulário (`z-[9998]`): visível, mas sem receber toques.
- A figurinha `nossa-senhora` tem `rule: () => true` em `src/lib/figurinhas/catalogo.ts`, por isso é concedida já no primeiro carregamento.
- Correção: `WhatsAppGate` recebe uma prop `afterGate` (ReactNode) renderizada só quando `status === "ok"`, fora da árvore `inert`; `ProtectedRoute` passa `<StickerReveal />` por ela em vez de como filho. O `useStickers` continua concedendo em segundo plano; só a exibição espera.
- Verificação com Playwright numa conta de teste sem telefone.

## Ideia opcional
O texto da primeira figurinha diz "Você completou: abra o álbum pela primeira vez", mas ela é dada antes de a pessoa abrir o álbum. Posso trocar para algo como "Bem-vindo ao BíbliaToon Club!".
