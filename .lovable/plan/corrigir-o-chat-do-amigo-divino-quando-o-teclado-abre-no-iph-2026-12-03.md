# Corrigir o chat do Amigo Divino quando o teclado abre no iPhone

## O que acontece
Ao tocar em "Digite sua mensagem...", o iPhone empurra a página para cima para abrir espaço ao teclado. A janela do chat continua presa ao topo antigo da tela, então sai da área visível e aparece a página do Amigo Divino por trás (card "Começar Jornada") com o menu inferior por cima do teclado.

## O que vai mudar
- A janela do chat passa a acompanhar a área visível da tela: com o teclado aberto, ela ocupa exatamente o espaço entre o topo e o teclado, com a caixa de texto logo acima dele.
- Com o teclado aberto, o espaço reservado para o menu inferior some e o chat fica por cima do menu, então o menu não aparece mais no meio da tela.
- Ao fechar o teclado, tudo volta ao lugar de antes (chat com o menu inferior visível embaixo).

## Detalhes técnicos
Arquivo: `src/components/ChatInterface.tsx`.
- Guardar `visualViewport.offsetTop` além de `height` (eventos resize/scroll já existem) e aplicar no container: `top: offsetTop`, `height: vv.height`, trocando `inset-0` por `left-0 right-0` para não conflitar com `bottom: 0`.
- Detectar teclado aberto (`window.innerHeight - vv.height > 150`): então `paddingBottom` fica só `0.75rem` (sem os 5.5rem do menu) e o z-index sobe acima da barra inferior (ex. `z-[60]`).
- No foco do textarea, forçar `window.scrollTo(0,0)` não é necessário; manter a limpeza ao fechar como está.
- Verificar no Playwright com viewport de celular simulando foco; o teste real fica para o iPhone após publicar build Web no Appflow (canal Production).
