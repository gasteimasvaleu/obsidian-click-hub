# Fundo com brilho roxo na Home

## Minha opinião

Sim, fica bom — mas com duas adaptações.

O gradiente da referência abre claro no centro e fecha em índigo (`#6366f1`) nas bordas.
Aqui o centro vira o **cinza da página** (`--background`, #EAEAF0), então a Home continua
exatamente como está no miolo; o que muda é a moldura. E no lugar do índigo genérico entra o
**roxo de ação do app** (`--user-accent`), o mesmo do botão "Acessar Cursos" — assim a cor
continua acompanhando o que a pessoa escolhe no Perfil.

Eu deixaria o roxo **suave** nas bordas (uma tinta sobre o cinza, não o roxo puro). Roxo puro
em 100% briga com as cartas brancas e pesa numa tela que já tem 10 cartas coloridas no carrossel.

## O que muda

**1. `src/index.css`** — uma classe nova, `.home-backdrop`, dentro de `@layer components`:

```css
.home-backdrop {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  background: radial-gradient(
    125% 125% at 50% 10%,
    hsl(var(--background)) 40%,
    color-mix(in srgb, hsl(var(--user-accent)) 55%, hsl(var(--background))) 100%
  );
}
```

**2. `src/pages/Index.tsx`** — três ajustes na Home:
- tirar `bg-background` da `div` de fora (o `body` já pinta o cinza, e ela cobriria o gradiente);
- adicionar `<div aria-hidden className="home-backdrop" />` como primeiro filho;
- passar `className="relative z-10"` ao `PageContainer`, para o conteúdo ficar acima do fundo.

A barra de cima e a de baixo já são `fixed z-50`, então continuam por cima e passam a receber o
reflexo roxo no vidro — o efeito que mais vale a pena aqui.

## Por que `fixed` e não `absolute`

A Home rola dentro de `#root`. Com `absolute inset-0` (como na referência) o gradiente estica
sobre a altura inteira do documento, e o roxo só apareceria no fim da página. Com `fixed`, a
moldura fica presa nas bordas da tela enquanto você rola. Não há nenhum ancestral com
`transform`/`filter` que quebre isso — conferi `App.tsx`, `ProtectedRoute` e `#root`.

## Contraste

Nada de texto fica sobre o gradiente: as cartas são brancas opacas, o botão "Acessar Cursos" é
escuro, a pílula litúrgica e o carrossel têm fundo próprio. O roxo aparece só nas margens e
atrás das barras flutuantes.

## Fora do escopo

Só a Home. Nenhuma outra página, nenhuma migration, nenhuma Edge Function.

## Verificação

- Compilação.
- Teste isolado no Playwright com o CSS real, medindo a cor nos cantos e no centro da tela e
  confirmando que o conteúdo fica acima da camada. A Home exige login e o projeto não ofereceu
  sessão de teste, então a conferência dentro da tela real fica para você no preview.

## Ajuste fácil depois

A intensidade é um número só: o `55%` do `color-mix`. Abaixo de ~35% fica quase imperceptível,
acima de ~70% vira roxo de verdade.
