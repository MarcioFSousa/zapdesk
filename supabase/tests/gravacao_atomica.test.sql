-- Roda com `npm run test:db`, no Postgres local. Tudo fica numa transação desfeita no fim: nenhum dado sobra.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(22);

-- Só o servidor executa as duas funções.
select ok(not has_function_privilege('anon', 'receive_message(uuid, text, text, text)', 'execute'), 'navegador não executa receive_message');
select ok(not has_function_privilege('authenticated', 'receive_message(uuid, text, text, text)', 'execute'), 'usuário logado não executa receive_message');
select ok(not has_function_privilege('anon', 'reply_to_contact(uuid, text)', 'execute'), 'navegador não executa reply_to_contact');
select ok(not has_function_privilege('authenticated', 'reply_to_contact(uuid, text)', 'execute'), 'usuário logado não executa reply_to_contact');

-- Primeira mensagem, com o mesmo papel que a API usa.
set local role service_role;
do $$ begin perform receive_message('00000000-0000-4000-8000-000000000001', 'Teste', '+5500900000001', 'primeira'); end $$;
reset role;
select is((select count(*) from messages m join contacts c on c.id = m.contact_id where c.phone = '+5500900000001'), 1::bigint, 'cria o contato com a mensagem ligada a ele');
select is((select status::text from contacts where phone = '+5500900000001'), 'novo', 'contato novo continua Novo até a primeira resposta');
select is((select last_message_at from contacts where phone = '+5500900000001'), (select created_at from messages where id = '00000000-0000-4000-8000-000000000001'), 'a hora do contato é a da mensagem');

-- Primeira resposta.
set local role service_role;
do $$ begin perform reply_to_contact((select id from contacts where phone = '+5500900000001'), 'resposta'); end $$;
reset role;
select is((select status::text from contacts where phone = '+5500900000001'), 'em_atendimento', 'a primeira resposta inicia o atendimento');
select is((select last_message_at from contacts where phone = '+5500900000001'), (select created_at from messages where body = 'resposta' and direction = 'outbound' and contact_id = (select id from contacts where phone = '+5500900000001')), 'a resposta também atualiza a hora do contato');

-- Resposta em conversa fechada não reabre.
update contacts set status = 'fechado' where phone = '+5500900000001';
select reply_to_contact((select id from contacts where phone = '+5500900000001'), 'até logo');
select is((select status::text from contacts where phone = '+5500900000001'), 'fechado', 'resposta não reabre conversa fechada');

-- Reenvio da Meta: mesmo id.
select is((select duplicate from receive_message('00000000-0000-4000-8000-000000000001', 'Teste', '+5500900000001', 'primeira')), true, 'mensagem repetida é avisada como repetida');
select is((select count(*) from messages where contact_id = (select id from contacts where phone = '+5500900000001') and direction = 'inbound'), 1::bigint, 'mensagem repetida não duplica');
select is((select status::text from contacts where phone = '+5500900000001'), 'fechado', 'mensagem repetida não reabre a conversa');

-- Falha na última etapa: nada do que veio antes pode ficar gravado.
create function pg_temp.fail() returns trigger language plpgsql as $$ begin raise exception 'falha simulada'; end $$;
create trigger fail_last_step before update of last_message_at on contacts for each row execute function pg_temp.fail();

select throws_ok($$ select receive_message('00000000-0000-4000-8000-000000000002', 'Outro nome', '+5500900000001', 'segunda') $$, 'falha simulada');
select is((select count(*) from messages where id = '00000000-0000-4000-8000-000000000002'), 0::bigint, 'falha desfaz a mensagem do cliente');
select is((select name from contacts where phone = '+5500900000001'), 'Teste', 'falha desfaz a troca do nome');
select throws_ok($$ select receive_message('00000000-0000-4000-8000-000000000003', 'Novo', '+5500900000002', 'oi') $$, 'falha simulada');
select is((select count(*) from contacts where phone = '+5500900000002'), 0::bigint, 'falha não deixa contato sem mensagem');
select throws_ok($$ select reply_to_contact((select id from contacts where phone = '+5500900000001'), 'resposta perdida') $$, 'falha simulada');
select is((select count(*) from messages where body = 'resposta perdida'), 0::bigint, 'falha desfaz a resposta do atendente');

-- O reenvio depois da falha agora conserta.
drop trigger fail_last_step on contacts;
select receive_message('00000000-0000-4000-8000-000000000002', 'Teste', '+5500900000001', 'segunda');
select is((select status::text from contacts where phone = '+5500900000001'), 'em_atendimento', 'o reenvio depois da falha reabre a conversa');

select is((select count(*) from reply_to_contact('00000000-0000-4000-8000-0000000000ff', 'oi')), 0::bigint, 'responder contato que não existe não grava nada');

select * from finish();
rollback;
