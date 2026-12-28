# Atualizar os ícones do botão “Acessar Cursos”

## Alterações
- Substituir a seta e o capelo em SVG pelas duas imagens enviadas, sem redesenhar nem recolorir.
- Manter a seta no estado inicial e o capelo na interação, preservando a animação atual.
- Dimensionar as imagens para ficarem legíveis dentro da área deslizante, sem cobrir o texto.
- Centralizar “Acessar Cursos” em relação à largura total do botão, deslocando-o para a esquerda em relação à posição atual e reservando espaço equilibrado nas laterais.
- Preservar o texto, o formato, as cores do botão e o destino `/plataforma`. Não alterar outros elementos da Home nem publicar.

## Detalhes técnicos
- Registrar os dois PNGs enviados com Lovable Assets e salvar os respectivos ponteiros em `src/assets/`.
- Em `src/pages/Index.tsx`, trocar somente os dois ícones do botão por imagens decorativas, mantendo as classes de animação.
- Em `src/index.css`, ajustar somente o tamanho/posicionamento dos ícones desse botão e a centralização de `.course-cta__label`.

## Verificação
- Conferir a compilação após as alterações.
- Conferir tamanho, centralização e transição no celular e em desktop, além do destino do botão quando houver acesso à Home logada.
- Se a tela exigir uma sessão indisponível para teste, informar essa limitação sem contornar o login.
