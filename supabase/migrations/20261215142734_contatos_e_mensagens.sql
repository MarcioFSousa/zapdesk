create type contact_status as enum ('novo', 'em_atendimento', 'fechado');
create type message_direction as enum ('inbound', 'outbound');

create table contacts (
  id uuid primary key default gen_random_uuid(),
  -- O telefone identifica o contato, sempre no formato internacional (+5511987654321).
  phone text not null unique check (phone ~ '^\+[1-9]\d{7,14}$'),
  name text not null check (length(trim(name)) between 1 and 100),
  status contact_status not null default 'novo',
  last_message_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table messages (
  id uuid primary key default gen_random_uuid(),
  contact_id uuid not null references contacts (id) on delete cascade,
  direction message_direction not null,
  body text not null check (length(trim(body)) between 1 and 4096),
  created_at timestamptz not null default now()
);

-- As duas leituras da tela: histórico de um contato e lista por atividade recente.
create index messages_contact_created_idx on messages (contact_id, created_at);
create index contacts_last_message_idx on contacts (last_message_at desc);

-- O navegador só lê, por causa do tempo real. Quem escreve é a API, com a chave do servidor.
alter table contacts enable row level security;
alter table messages enable row level security;

create policy "leitura pública" on contacts for select to anon using (true);
create policy "leitura pública" on messages for select to anon using (true);

revoke all on contacts, messages from anon, authenticated;
grant select on contacts, messages to anon;
grant select, insert, update on contacts, messages to service_role;

alter publication supabase_realtime add table contacts, messages;
