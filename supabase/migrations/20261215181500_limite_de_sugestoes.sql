-- Uma linha por sugestão pedida à IA. Serve só para contar quantas houve na última hora.
create table suggestion_requests (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now()
);

create index suggestion_requests_created_idx on suggestion_requests (created_at);

-- Sem política de leitura: só o servidor usa esta tabela.
alter table suggestion_requests enable row level security;
revoke all on suggestion_requests from anon, authenticated;
grant select, insert on suggestion_requests to service_role;
