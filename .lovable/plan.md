# Fazer o Live Update do Appflow voltar a funcionar

## O que aconteceu
A falha veio da correção que fiz há pouco para a figurinha travada. Para testar essa correção, adicionei ao projeto uma ferramenta de testes que exige uma versão mais nova de outra ferramenta já instalada. Aqui no editor isso passa, mas o Appflow é mais rigoroso na hora de instalar as peças do projeto e para logo nesse passo ("dependency_install"), antes mesmo de montar o app.

Nada do app em si está quebrado: a correção da figurinha continua valendo, só não consegue ser enviada aos celulares enquanto a instalação falhar.

## O que vou mudar
1. Remover a ferramenta de testes que causa o conflito. Ela não é usada pelo app nem é necessária para o teste que escrevi.
2. Ajustar o arquivo de preparação dos testes para não depender dela.
3. Conferir rodando aqui a mesma instalação que o Appflow faz, até ela terminar sem erro, e rodar os testes de novo.

## Depois
Você dispara um build Web novo no Appflow, canal Production. Com ele vão juntas a correção do Live Update e a da figurinha travada.

## Detalhes técnicos
- Log do Appflow: `npm ci` falha por `package-lock.json` fora de sincronia (já era assim antes; o Appflow cai para `npm install --quiet`, que funcionava). Agora o `npm install` falha com `ERESOLVE`: `@testing-library/jest-dom@8.0.0` declara `peerOptional vitest ">=5 <6"`, e o projeto usa `vitest ^2.1`.
- Correção: `bun remove @testing-library/jest-dom`; tirar `import "@testing-library/jest-dom"` de `src/test/setup.ts` (o teste `WhatsAppGate.test.tsx` não usa matchers do jest-dom).
- Verificação: `npm install --dry-run --quiet` (sem `--legacy-peer-deps`) numa cópia em /tmp deve sair com código 0; `bunx vitest run src/components/WhatsAppGate.test.tsx`.
- Não mexer no `package-lock.json` (arquivo da plataforma).
