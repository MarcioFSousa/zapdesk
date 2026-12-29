# Decisões

O que decidi, por quê e o que ficou de fora.

## Já no código

### Next.js para a tela e a API

- **Por quê:** um projeto só, um comando para rodar e os mesmos tipos dos dois lados.
- **Ficou de fora:** API separada. Seria mais um processo para subir, sem ganho neste tamanho.

### Cloudflare Workers

- **Por quê:** é onde já ficam meus outros projetos, e o plano gratuito basta para este tamanho.
- **Ficou de fora:** Vercel, que é o caminho mais direto para Next, mas eu teria mais uma conta para cuidar.

### Tela dividida e telas separadas

- `/` mostra o celular e o CRM lado a lado. `/simulador` e `/crm` abrem cada um sozinho.
- **Por quê:** a dividida mostra o fluxo inteiro. As separadas deixam testar em dois navegadores.
- **Ficou de fora:** ter só a dividida. Pareceria que os lados conversam pelo estado do React, e não pelo banco.

### Tipos saem do Zod

- **Por quê:** o mesmo schema que valida a entrada gera o tipo. Um não muda sem o outro.
- **Ficou de fora:** `interface` escrita à mão ao lado do schema.

### A IA escreve, a pessoa envia

- A sugestão cai no campo de resposta, com um aviso para revisar.
- **Por quê:** quem responde pelo cliente é o atendente, e nada sai sem ele ler.
- **Ficou de fora:** resposta automática. Também testei um popup e troquei pelo jeito do meu CRM, direto no campo.

### A IA tem limite de uso

- São 30 sugestões por hora no app inteiro, com até 300 tokens cada, num modelo barato (Gemini Flash-Lite, pela Vertex). Sem a chave, o resto funciona e o botão avisa o que falta.
- **Por quê:** o CRM não tem login. Sem limite, qualquer visitante gastaria a conta da IA.
- **Ficou de fora:** contar na memória do servidor. Publicado, ele roda em várias cópias e cada uma teria a sua contagem, por isso ela fica no banco.
- **Limite:** como a conta é uma só, um visitante insistente trava o botão para todos por uma hora.

### `motion` só no botão da IA

- **Por quê:** um ícone sai enquanto o outro entra, e o CSS não anima um elemento que o React já removeu.
- **Ficou de fora:** usar a biblioteca no resto da tela, que é CSS e View Transitions do navegador.

### Supabase

- **Por quê:** é Postgres e já vem com tempo real. E também é com o que estou mais acostumado.
- **Ficou de fora:** Cloudflare D1, que uso no meu CRM. Não tem tempo real pronto, eu teria que montar WebSocket na mão, daí fica inviável.

### Webhook só recebe

- `POST /api/webhook/whatsapp` recebe a mensagem do cliente e confere um segredo no header. A resposta do CRM sai por outra rota.
- **Por quê:** na integração real é a Meta quem chama o webhook. Para responder, o CRM chama a API do WhatsApp.
- **Ficou de fora:** uma rota só para os dois sentidos.

### Telefone identifica o contato

- Só celular do Brasil: DDD que existe, 9 e mais 8 dígitos. Salvo no formato internacional (`+5511987654321`).
- A máscara do simulador só formata enquanto a pessoa digita. Quem valida é o servidor, porque o webhook pode ser chamado sem passar pela tela.
- **Por quê:** é assim que o WhatsApp identifica uma pessoa. O nome pode mudar, e fica o mais recente.
- **Ficou de fora:** cadastro com e-mail ou login no simulador. Também número fixo e de outros países: cliente de WhatsApp escreve do celular.

### Status tem regra

- Novo vai para Em atendimento ou Fechado. Em atendimento vai para Fechado. Fechado volta para Em atendimento.
- A primeira resposta tira o contato de Novo. Mensagem de contato fechado reabre a conversa.
- **Por quê:** ninguém volta a ser Novo depois de atendido, e mensagem nova não pode ficar escondida em Fechado.
- **Ficou de fora:** mudança livre entre os três.

### O servidor faz o papel da Meta

- O simulador chama uma função no servidor, e ela chama o webhook com o segredo.
- **Por quê:** o simulador roda no navegador, e lá qualquer um leria o segredo. Assim a mensagem passa pelo webhook de verdade.
- **Ficou de fora:** o simulador gravar direto no banco. Seria menos código, mas não simularia a integração.

### Mensagem repetida não duplica

- O celular gera o id da mensagem. Se o webhook recebe o mesmo id de novo, responde OK e não grava outra vez.
- **Por quê:** a Meta reenvia quando não recebe a confirmação, e cada mensagem dela também vem com id.
- **Ficou de fora:** comparar texto e horário. Um cliente pode mandar "ok" duas vezes de verdade.

### Contato e mensagem são gravados juntos

- Uma função no Postgres grava o contato, a mensagem e o status numa transação só: ou grava tudo, ou nada. Vale para a mensagem do cliente e para a resposta do atendente. Cada gravação e cada falha viram uma linha de JSON no log, só com ids, status e motivo.
- **Por quê:** antes eram chamadas separadas. Se a última falhasse, o reenvio da Meta encontrava a mensagem já salva e não corrigia o contato.
- **Ficou de fora:** manter a mudança automática de status no TypeScript. A regra ficaria escrita em dois lugares.

### Lida é uma hora no contato

- O contato guarda até quando cada lado leu. Mensagem criada até essa hora aparece como lida.
- **Por quê:** abrir uma conversa com 50 mensagens grava uma linha, e não 50. O tempo real também avisa uma vez só.
- **Ficou de fora:** marcar cada mensagem. Só valeria a pena para mostrar a hora da leitura de cada uma.
- **Limite:** o CRM mostra Enviada e Lida, mas não Entregue, porque não tem como saber se a resposta chegou ao aparelho.

### Depois de uma queda, a tela busca o que perdeu

- A cada conexão com o tempo real, o CRM e o celular buscam os dados de novo no servidor e juntam pelo id.
- **Por quê:** o tempo real não reenvia o que passou enquanto a conexão estava fora.
- **Ficou de fora:** buscar de tempos em tempos. Seria pedido ao servidor mesmo sem novidade.

### O navegador só lê o banco

- O tempo real lê direto do Supabase. Toda escrita passa pela API.
- **Por quê:** a chave que escreve fica só no servidor.
- **Limite:** o CRM não tem login, então a leitura é aberta. Serve para a demonstração, não para produção.

### Testes sem banco

- `npm test` cobre as regras e as rotas, com o acesso ao banco simulado. Só a gravação atômica tem teste no Postgres local, à parte: `npm run test:db`.
- **Por quê:** rodam em qualquer máquina, sem configurar nada.
- **Ficou de fora:** teste de integração para as outras consultas. Nelas, erro de SQL só aparece rodando o app.
