# Regras do projeto

Valem para todo código deste repositório, escrito por mim ou com IA.

## TypeScript

- `strict` ligado. Sem `any`, sem `@ts-ignore`, sem `eslint-disable`.
- Sem cast. O único `as` aceito é `as const`.
- O tipo de contato, mensagem e status sai do schema Zod com `z.infer`.
- Estado com fases é união discriminada, não vários booleanos. Exemplo: `Suggestion` em `Conversation.tsx`.

## Testes

- Regra pura e rota da API têm teste. O da rota simula os services, que são quem fala com o banco.
- O teste entra num commit `test:` que falha. A implementação vem no `feat:` ou `fix:` seguinte, que passa.

## Dados e segredos

- Zod valida tudo que vem de fora: corpo do webhook, variáveis de ambiente e resposta do banco.
- Segredo só é lido pelo `src/lib/env.ts`, que importa `server-only`: se for parar no navegador, o build quebra.
- O navegador só lê o banco. Toda escrita passa pela API.

## Interface

- Toda animação respeita `prefers-reduced-motion`.
- Trocar de conversa anima em até 250 ms e nunca segura o clique. Passar o mouse na lista não anima: o destaque acompanha na hora.

## Git

- Commit em português, no formato `tipo: o que mudou`.
- Antes de subir, `npm run lint`, `npm run typecheck` e `npm test` passam.
- `.env*` fica fora do Git. Só o `.env.example`, sem segredos, pode entrar.
