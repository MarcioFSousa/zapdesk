# zapdesk

Simulador de WhatsApp integrado a um CRM. O cliente escreve no celular, a mensagem chega ao servidor por um webhook, fica salva no banco e aparece no CRM na hora. A resposta do atendente volta para o celular.

**Demonstração:** https://zapdesk.mfsousa.dev (só dados fictícios)

## O que testar

1. Na página inicial, o celular fica à esquerda e o CRM à direita.
2. No celular, entre com um nome e um celular novo e mande uma mensagem. O contato aparece no topo da lista.
3. Abra o contato e responda. A resposta chega ao celular, e o status muda para Em atendimento.
4. Clique em **Trocar contato** e entre como Ana Ribeiro, `11 98765-4321`. A conversa dela continua de onde parou.
5. O ✓✓ fica azul quando o outro lado abre a conversa.
6. Para ver o tempo real entre dois navegadores, abra `/simulador` em um e `/crm` no outro.

## Como rodar

Você precisa do Node 22.19 ou mais novo e do Docker aberto.

```bash
git clone https://github.com/MarcioFSousa/zapdesk.git
cd zapdesk
npm install
npx supabase@3 start
cp .env.example .env.local
```

O `supabase start` cria o banco com as tabelas e três contatos de exemplo. Na primeira vez ele baixa as imagens do Docker, o que leva alguns minutos. No fim, mostra as chaves.

Preencha o `.env.local`:

| Variável                               | O que colocar                                                                           |
| -------------------------------------- | --------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | a chave **Publishable**                                                                 |
| `SUPABASE_SECRET_KEY`                  | a chave **Secret**                                                                      |
| `WEBHOOK_SECRET`                       | qualquer texto com 16 caracteres ou mais                                                |
| `GOOGLE_VERTEX_API_KEY`                | opcional, só para o botão Sugerir resposta (chave de API da Vertex AI, no Google Cloud) |

As outras já vêm preenchidas. Para ver as chaves de novo, rode `npx supabase@3 status`.

```bash
npm run dev
```

Abra http://localhost:3000. Se essa porta estiver ocupada, o Next usa outra: coloque a nova também na `WEBHOOK_URL`.

Para voltar aos dados de exemplo, `npx supabase@3 db reset`. Para desligar o banco, `npx supabase@3 stop`.

### Sem Docker

Crie um projeto vazio no [Supabase](https://supabase.com/dashboard) e copie o endereço em **Connect > Session pooler**. No lugar do `supabase start`, rode:

```bash
npx supabase@3 db push --include-seed --remote="postgresql://..."
```

As chaves ficam em **Project Settings > API Keys**. Troque também a `NEXT_PUBLIC_SUPABASE_URL` pela URL do projeto.

## Testes

```bash
npm test
npm run lint
npm run typecheck
```

Rodam sem banco e sem `.env.local`. Os testes da gravação no Postgres são à parte e precisam do `supabase start`:

```bash
npm run test:db
```

## O caminho da mensagem

1. O celular chama uma função no servidor, que faz o papel da Meta (`src/app/simulador/actions.ts`).
2. Ela chama o webhook com um segredo no header (`src/app/api/webhook/whatsapp/route.ts`).
3. O webhook confere o segredo, valida os dados e salva o contato e a mensagem (`src/services/messages.ts`).
4. O banco avisa o navegador, e o CRM mostra a mensagem (`src/lib/realtime.ts`).
5. A resposta do atendente sai por outra rota e chega ao celular do mesmo jeito.

| Rota                                | O que faz                               |
| ----------------------------------- | --------------------------------------- |
| `POST /api/webhook/whatsapp`        | recebe a mensagem do cliente            |
| `GET /api/contacts`                 | lista os contatos com a última mensagem |
| `GET /api/contacts/:id/messages`    | devolve o histórico                     |
| `POST /api/contacts/:id/messages`   | envia a resposta do atendente           |
| `POST /api/contacts/:id/read`       | marca a conversa como lida              |
| `PATCH /api/contacts/:id/status`    | muda o status                           |
| `POST /api/contacts/:id/suggestion` | sugere uma resposta com IA              |

## Limites

- **Sem login.** Quem tem o link lê as conversas e responde. Com clientes de verdade, o login viria primeiro.
- **O webhook usa um formato próprio, mais simples que o da API oficial da Meta.** Para ligar no WhatsApp de verdade, mudam o schema (`src/schemas/webhook.ts`), a conferência da assinatura e o envio da resposta, que passaria pela API deles.
- **Só texto.** Sem imagem, áudio ou arquivo.
- **A IA tem limite** de 30 sugestões por hora no app inteiro, para um visitante não gastar a conta.
- **O `npm test` simula o banco.** Só a gravação de mensagens é testada no Postgres. Nas outras consultas, um erro de SQL só aparece rodando o app.

## Por que esta stack

- **Next.js:** tela e API num projeto só, com os mesmos tipos dos dois lados.
- **Supabase:** é Postgres e já vem com tempo real.
- **Zod:** o schema que valida a entrada também gera o tipo.
- **Vercel AI SDK com Gemini Flash-Lite, pela Vertex:** barato, rápido e cobrado pelo uso.
- **Cloudflare Workers:** é onde já ficam meus outros projetos.

O que pesou em cada escolha está em [docs/decisoes.md](docs/decisoes.md).

## Como usei IA

O código foi escrito com o Claude Code. O escopo e as decisões são meus, e revisei o código antes de entregar.

- [AGENTS.md](AGENTS.md): as regras que ele segue.
- [docs/decisoes.md](docs/decisoes.md): o que decidi, por quê e o que ficou de fora.
