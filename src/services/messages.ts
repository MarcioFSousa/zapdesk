import "server-only";
import { z } from "zod";
import { logEvent, logFailure } from "@/lib/log";
import { supabaseAdmin } from "@/lib/supabase";
import { contactRowSchema, contactStatusSchema, type Contact } from "@/schemas/contact";
import { messageRowSchema, type Message } from "@/schemas/message";
import type { WebhookPayload, WebhookResponse } from "@/schemas/webhook";

const receivedMessageSchema = z.object({ contact_id: z.uuid(), status: contactStatusSchema, duplicate: z.boolean() });
type Conversation = { contact: Contact; messages: Message[] };

// Cada lado lê as mensagens que o outro mandou.
const readers = {
  agent: { received: "inbound", column: "read_by_agent_at" },
  customer: { received: "outbound", column: "read_by_customer_at" },
} as const;

/** Mensagem que chega do cliente. O banco grava contato, mensagem e status juntos, ou nada. */
export async function receiveMessage({ messageId, name, phone, body }: WebhookPayload): Promise<WebhookResponse> {
  const { contact_id: contactId, status, duplicate } = await logFailure("message_receive_failed", { messageId }, async () => {
    const { data } = await supabaseAdmin()
      .rpc("receive_message", { p_message_id: messageId, p_name: name, p_phone: phone, p_body: body })
      .single()
      .throwOnError();
    return receivedMessageSchema.parse(data);
  });

  logEvent("message_received", { messageId, contactId, status, duplicate });
  return { contactId };
}

/** Resposta do atendente, também gravada inteira ou nada. Devolve null se o contato não existe. */
export async function replyToContact(contactId: string, body: string): Promise<Message | null> {
  const message = await logFailure("reply_failed", { contactId }, async () => {
    const { data } = await supabaseAdmin().rpc("reply_to_contact", { p_contact_id: contactId, p_body: body }).maybeSingle().throwOnError();
    return messageRowSchema.nullable().parse(data);
  });

  if (message) logEvent("reply_saved", { messageId: message.id, contactId });
  return message;
}

/** Histórico de quem volta ao simulador com o mesmo telefone. Devolve null se é a primeira vez. */
export async function findConversation(phone: string): Promise<Conversation | null> {
  const { data } = await supabaseAdmin().from("contacts").select("*").eq("phone", phone).maybeSingle().throwOnError();
  if (!data) return null;
  const contact = contactRowSchema.parse(data);
  return { contact, messages: await listMessages(contact.id) };
}

/** Grava até qual mensagem este lado leu. Devolve null se não há mensagem para ler. */
export async function markAsRead(contactId: string, reader: keyof typeof readers): Promise<Contact | null> {
  const db = supabaseAdmin();
  const { received, column } = readers[reader];
  const last = await db
    .from("messages")
    .select("created_at")
    .eq("contact_id", contactId)
    .eq("direction", received)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle()
    .throwOnError();
  if (!last.data) return null;

  // A hora vem da mensagem, e não do relógio do servidor: os dois podem estar alguns milissegundos diferentes.
  const { data } = await db.from("contacts").update({ [column]: last.data.created_at }).eq("id", contactId).select("*").single().throwOnError();
  return contactRowSchema.parse(data);
}

export async function listMessages(contactId: string): Promise<Message[]> {
  const { data } = await supabaseAdmin().from("messages").select("*").eq("contact_id", contactId).order("created_at").throwOnError();
  return z.array(messageRowSchema).parse(data);
}
