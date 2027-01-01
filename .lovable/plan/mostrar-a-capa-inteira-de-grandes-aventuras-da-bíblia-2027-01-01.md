# Mostrar a capa inteira de Grandes Aventuras da Bíblia

## Ajuste
- Corrigir somente a capa de **Grandes Aventuras da Bíblia** na lista de cursos.
- Mostrar a imagem inteira, incluindo a parte inferior do título, sem ampliar ao passar o mouse.
- Manter o tamanho do cartão e os cantos arredondados. Se a proporção da imagem for diferente, o espaço restante usará o fundo atual do cartão.
- Preservar todas as outras capas, os textos, a ordem e os destinos dos cursos.

## Detalhes técnicos
- Alterar apenas `src/components/plataforma/CourseCarousel.tsx`.
- Identificar o curso pelo título normalizado com `stripEmoji`, sem mudar a escolha da imagem.
- Para esse curso, usar `object-contain object-center` e não aplicar `group-hover:scale-105`; manter as classes atuais nos demais.
- Não alterar imagens, dados, funções ou configurações. Não publicar.

## Validação
- Conferir que o título completo da capa aparece no desktop e no celular, inclusive com o mouse sobre o cartão.
- Conferir que as outras capas mantêm o enquadramento e a animação atuais.
- Conferir a compilação. Se a tela exigir uma sessão indisponível, informar a limitação da conferência na página real.