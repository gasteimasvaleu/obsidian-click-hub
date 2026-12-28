# Modernizar o botão “Acessar Cursos”

## Mudança visual
- Substituir somente o botão “Acessar Cursos” da Home por uma pílula escura de largura total, inspirada na referência enviada.
- Remover a imagem das pessoas e o espaço lateral reservado para ela.
- Usar as cores do app: fundo baseado em `foreground`, área deslizante em `user-accent` e ícones em `user-accent-foreground`; não usar o verde nem o telefone da referência.
- Manter o texto “Acessar Cursos” e a seta. No hover e no foco, a área colorida se expande e revela um ícone de cursos; no toque, haverá uma resposta visual de pressão sem depender de hover.
- Respeitar `prefers-reduced-motion` e manter texto e ícones legíveis em todos os estados.

## Implementação
- `src/pages/Index.tsx`: trocar apenas a marcação e os imports necessários desse botão, preservando `navigate('/plataforma')`.
- `src/index.css`: adicionar estilos específicos e isolados para esse botão, usando os tokens existentes; não alterar os estilos dos demais cards, botões ou páginas.
- Não adicionar imagens, dependências, dados, migrations ou alterações de navegação.

## Verificação
- Conferir o preview em celular e desktop: aparência, ausência da imagem, alinhamento, toque, foco de teclado e redução de movimento.
- Confirmar que o botão continua abrindo `/plataforma` e que o build termina sem erros.
