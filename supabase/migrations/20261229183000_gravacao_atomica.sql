-- Contato e mensagem na mesma transação: ou grava tudo, ou nada.
-- As duas funções travam a linha do contato, para uma mensagem não passar por cima da outra.

-- Mensagem que chega do cliente: cria o contato pelo telefone, ou atualiza o nome se ele já existe.
create function receive_message(p_message_id uuid, p_name text, p_phone text, p_body text)
returns table (contact_id uuid, status contact_status, duplicate boolean)
language plpgsql
set search_path = public
as $$
declare
  contact contacts;
  message messages;
begin
  insert into contacts (phone, name) values (p_phone, p_name)
  on conflict (phone) do update set name = excluded.name
  returning * into contact;

  -- clock_timestamp e não now(): a hora conta depois da espera pela trava, e a ordem das mensagens fica certa.
  insert into messages (id, contact_id, direction, body, created_at)
  values (p_message_id, contact.id, 'inbound', p_body, clock_timestamp())
  on conflict (id) do nothing
  returning * into message;

  -- A Meta reenvia quando não recebe confirmação. Mensagem repetida não muda mais nada.
  if message.id is null then
    return query select contact.id, contact.status, true;
    return;
  end if;

  -- Mensagem do cliente reabre a conversa fechada.
  update contacts c
  set status = case when c.status = 'fechado' then 'em_atendimento' else c.status end,
      last_message_at = message.created_at
  where c.id = contact.id
  returning * into contact;

  return query select contact.id, contact.status, false;
end;
$$;

-- Resposta do atendente. Não devolve linha se o contato não existe.
create function reply_to_contact(p_contact_id uuid, p_body text)
returns setof messages
language plpgsql
set search_path = public
as $$
declare
  message messages;
begin
  perform 1 from contacts c where c.id = p_contact_id for update;
  if not found then
    return;
  end if;

  insert into messages (contact_id, direction, body, created_at)
  values (p_contact_id, 'outbound', p_body, clock_timestamp())
  returning * into message;

  -- A primeira resposta inicia o atendimento.
  update contacts c
  set status = case when c.status = 'novo' then 'em_atendimento' else c.status end,
      last_message_at = message.created_at
  where c.id = p_contact_id;

  return next message;
end;
$$;

-- O Supabase libera função nova para todos. Estas são só da API, com a chave do servidor.
revoke execute on function receive_message(uuid, text, text, text), reply_to_contact(uuid, text) from public, anon, authenticated;
grant execute on function receive_message(uuid, text, text, text), reply_to_contact(uuid, text) to service_role;
