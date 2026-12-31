# Aumentar o limite de envio das thumbnails de 5MB para 50MB

## O que muda

Nos três campos **"Thumbnail"** do painel administrativo, o arquivo enviado passa a poder ter até **50MB** (hoje o limite é 5MB):

- **Cursos** → Thumbnail (Carrossel)
- **Módulos** → Thumbnail (Lista)
- **Aulas** → Thumbnail

O aviso que aparece embaixo do campo ("Máximo: 5MB") passa a mostrar "Máximo: 50MB" automaticamente, porque ele lê o mesmo número.

## O que não muda

- Banners, imagens da página do curso e banners do hero continuam com limite de 5MB.
- Vídeos e materiais continuam com os limites de hoje.
- Nada de banco de dados, migrations ou Edge Functions.

## Detalhes técnicos

- `src/pages/admin/plataforma/CoursesManager.tsx` linha 342: `maxSizeMB={5}` → `maxSizeMB={50}` (campo Thumbnail, pasta `courses/thumbnails`)
- `src/pages/admin/plataforma/ModulesManager.tsx` linha 409: `maxSizeMB={5}` → `maxSizeMB={50}` (pasta `modules/thumbnails`)
- `src/pages/admin/plataforma/LessonsManager.tsx` linha 603: `maxSizeMB={5}` → `maxSizeMB={50}` (pasta `lessons/thumbnails`)

A validação de tamanho fica em `src/lib/uploadMedia.ts`, que compara o arquivo com o `maxSizeMB` recebido — não precisa de alteração.

## Ponto de atenção

O bucket `plataforma` não tem limite próprio: ele herda o limite geral do projeto no Supabase. Se esse limite geral for menor que 50MB, o servidor ainda vai recusar arquivos grandes, e aí o ajuste precisa ser feito no painel do Supabase (fora do código).

## Verificação

Conferir que a compilação passa e que as três telas do painel mostram "Máximo: 50MB" no campo Thumbnail.
