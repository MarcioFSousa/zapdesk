-- Até quando cada lado leu a conversa. Mensagem criada até essa hora conta como lida.
alter table contacts
  add column read_by_agent_at timestamptz,
  add column read_by_customer_at timestamptz;
