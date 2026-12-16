-- Três conversas de exemplo, uma em cada status.
insert into contacts (id, name, phone, status, last_message_at, created_at, read_by_agent_at, read_by_customer_at) values
  ('6f1c2a9e-1b7d-4c3e-9a51-2f8d7e6b4a10', 'Ana Ribeiro', '+5511987654321', 'novo', '2026-12-14T13:42:00Z', '2026-12-14T13:40:00Z', null, null),
  ('8a3e5d21-4c9f-4b7a-8e62-5d1f3c9a7b20', 'Bruno Matos', '+5521998761234', 'em_atendimento', '2026-12-14T12:15:00Z', '2026-12-02T15:20:00Z', '2026-12-14T12:15:00Z', '2026-12-14T12:03:00Z'),
  ('2d7b9f43-6e1a-4d8c-b735-9c2e4a6f1d30', 'Carla Nunes', '+5531987001122', 'fechado', '2026-12-13T19:30:00Z', '2026-11-21T18:05:00Z', '2026-12-13T19:22:00Z', null);

insert into messages (contact_id, direction, body, created_at) values
  ('6f1c2a9e-1b7d-4c3e-9a51-2f8d7e6b4a10', 'inbound', 'Oi! Vi o anúncio do plano anual. Ainda está com desconto?', '2026-12-14T13:40:00Z'),
  ('6f1c2a9e-1b7d-4c3e-9a51-2f8d7e6b4a10', 'inbound', 'Queria entender se dá para parcelar.', '2026-12-14T13:42:00Z'),
  ('8a3e5d21-4c9f-4b7a-8e62-5d1f3c9a7b20', 'inbound', 'Bom dia, meu pedido 4821 ainda não chegou.', '2026-12-14T11:58:00Z'),
  ('8a3e5d21-4c9f-4b7a-8e62-5d1f3c9a7b20', 'outbound', 'Bom dia, Bruno! Já estou verificando com a transportadora.', '2026-12-14T12:03:00Z'),
  ('8a3e5d21-4c9f-4b7a-8e62-5d1f3c9a7b20', 'inbound', 'Obrigado, fico no aguardo.', '2026-12-14T12:15:00Z'),
  ('2d7b9f43-6e1a-4d8c-b735-9c2e4a6f1d30', 'inbound', 'Consegui trocar o tamanho, deu tudo certo.', '2026-12-13T19:22:00Z'),
  ('2d7b9f43-6e1a-4d8c-b735-9c2e4a6f1d30', 'outbound', 'Que ótimo, Carla! Qualquer coisa, é só chamar.', '2026-12-13T19:30:00Z');
