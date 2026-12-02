# WhatsApp por cima da home

Hoje, quando falta o WhatsApp, a tela troca a home inteira por um fundo branco com o formulário. A ideia é a home continuar aparecendo atrás, com o formulário flutuando por cima.

## O que muda para o usuário
- A home (ou a página que ele abriu) aparece normalmente ao fundo, levemente escurecida e desfocada.
- O formulário "Qual o seu WhatsApp?" fica num card centralizado por cima, com o mesmo visual de hoje.
- Continua sem botão de fechar e sem pular: tocar fora ou no fundo não faz nada, e a página de trás não rola nem responde a toques.
- Depois de salvar, o card some e a home já está lá, sem recarregar.

## Detalhes técnicos
- Arquivo: `src/components/WhatsAppGate.tsx`.
- Quando o status for "needed", renderizar `children` e, por cima, uma camada `fixed inset-0 z-[9998]` com `bg-black/40 backdrop-blur-sm`, `flex items-center justify-center px-4`, contendo o mesmo `form` + `BubbleSection`.
- A página de trás recebe `aria-hidden` e `inert` enquanto o card está aberto, e o `body` fica sem rolagem; tudo volta ao salvar.
- O estado "checking" continua como está (tela de carregando), para a home não piscar antes da checagem.
- Nada muda na lógica de salvar nem na checagem do telefone.
