# Aumentar o limite de envio das imagens do painel de 5MB para 50MB

## O que muda

Todos os campos de **imagem** do painel administrativo que hoje aceitam até 5MB passam a aceitar até **50MB**:

**Cursos**
- Thumbnail (Carrossel)
- Imagem Desktop e Imagem Mobile (Imagens da Página do Curso)
- Banner Desktop e Banner Mobile (Banners do Header)

**Módulos**
- Thumbnail (Lista)
- Banner Desktop e Banner Mobile (Banners do Header)

**Aulas**
- Thumbnail

**Configurações da Plataforma (Header/Hero)**
- Banner Desktop e Banner Mobile

São 11 campos no total. O aviso embaixo de cada um ("Máximo: 5MB") passa a mostrar "Máximo: 50MB" sozinho, porque lê o mesmo número.

## O que não muda

- Vídeos continuam com os limites de hoje (500MB nos cursos, 100MB no hero, 1000MB nas aulas).
- Materiais continuam em 50MB.
- Imagens da comunidade e avatar continuam com os limites de hoje.
- Nada de banco de dados, migrations ou Edge Functions.

## Detalhes técnicos

Trocar `maxSizeMB={5}` por `maxSizeMB={50}` em:

- `src/pages/admin/plataforma/CoursesManager.tsx` — linhas 342, 365, 380, 436, 451
- `src/pages/admin/plataforma/ModulesManager.tsx` — linhas 409, 429, 444
- `src/pages/admin/plataforma/LessonsManager.tsx` — linha 603
- `src/pages/admin/plataforma/PlatformSettingsManager.tsx` — linhas 192, 207

A validação de tamanho fica em `src/lib/uploadMedia.ts`, que compara o arquivo com o `maxSizeMB` recebido — não precisa de alteração.

## Ponto de atenção

O bucket `plataforma` não tem limite próprio: herda o limite geral do projeto no Supabase. Se esse limite geral for menor que 50MB, o servidor ainda recusa arquivos grandes, e aí o ajuste precisa ser feito no painel do Supabase (Configurações → Storage).

## Verificação

Conferir que a compilação passa e que os campos mostram "Máximo: 50MB" nas quatro telas do painel.
