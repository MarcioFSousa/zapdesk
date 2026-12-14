import type { Contact } from "@/schemas/contact";
import type { Message } from "@/schemas/message";

// Dados de exemplo da UI enquanto o banco não existe; viram o seed do Supabase na etapa seguinte.
const ana = "6f1c2a9e-1b7d-4c3e-9a51-2f8d7e6b4a10";
const bruno = "8a3e5d21-4c9f-4b7a-8e62-5d1f3c9a7b20";
const carla = "2d7b9f43-6e1a-4d8c-b735-9c2e4a6f1d30";

export const sampleContacts: Contact[] = [
  { id: ana, name: "Ana Ribeiro", phone: "+5511987654321", status: "novo", lastMessageAt: "2026-12-14T13:42:00Z", createdAt: "2026-12-14T13:40:00Z" },
  { id: bruno, name: "Bruno Matos", phone: "+5521998761234", status: "em_atendimento", lastMessageAt: "2026-12-14T12:15:00Z", createdAt: "2026-12-02T15:20:00Z" },
  { id: carla, name: "Carla Nunes", phone: "+5531987001122", status: "fechado", lastMessageAt: "2026-12-13T19:30:00Z", createdAt: "2026-11-21T18:05:00Z" },
];

export const sampleMessages: Message[] = [
  { id: "a1b2c3d4-0001-4000-8000-000000000001", contactId: ana, direction: "inbound", body: "Oi! Vi o anúncio do plano anual. Ainda está com desconto?", createdAt: "2026-12-14T13:40:00Z" },
  { id: "a1b2c3d4-0001-4000-8000-000000000002", contactId: ana, direction: "inbound", body: "Queria entender se dá para parcelar.", createdAt: "2026-12-14T13:42:00Z" },
  { id: "a1b2c3d4-0002-4000-8000-000000000001", contactId: bruno, direction: "inbound", body: "Bom dia, meu pedido 4821 ainda não chegou.", createdAt: "2026-12-14T11:58:00Z" },
  { id: "a1b2c3d4-0002-4000-8000-000000000002", contactId: bruno, direction: "outbound", body: "Bom dia, Bruno! Já estou verificando com a transportadora.", createdAt: "2026-12-14T12:03:00Z" },
  { id: "a1b2c3d4-0002-4000-8000-000000000003", contactId: bruno, direction: "inbound", body: "Obrigado, fico no aguardo.", createdAt: "2026-12-14T12:15:00Z" },
  { id: "a1b2c3d4-0003-4000-8000-000000000001", contactId: carla, direction: "inbound", body: "Consegui trocar o tamanho, deu tudo certo.", createdAt: "2026-12-13T19:22:00Z" },
  { id: "a1b2c3d4-0003-4000-8000-000000000002", contactId: carla, direction: "outbound", body: "Que ótimo, Carla! Qualquer coisa, é só chamar.", createdAt: "2026-12-13T19:30:00Z" },
];

export const sampleSuggestion = "Oi, Ana! O desconto do plano anual vale até sexta e dá para parcelar em até 12x no cartão. Quer que eu envie o link?";
