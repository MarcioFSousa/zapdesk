import "server-only";
import { z } from "zod";
import { statusAfterMessage } from "@/lib/contact-status";
import { supabaseAdmin } from "@/lib/supabase";
import { contactSchema } from "@/schemas/contact";
import { messageRowSchema, type Message } from "@/schemas/message";
import type { WebhookPayload, WebhookResponse } from "@/schemas/webhook";

const savedContactSchema = contactSchema.pick({ id: true, status: true });
type SavedContact = z.infer<typeof savedContactSchema>;
type Conversation = { contactId: string; messages: Message[] };

/** Mensagem que chega do cliente: cria o contato pelo telefone, ou atualiza o nome se ele já existe. */
export async function receiveMessage({ messageId, name, phone, body }: WebhookPayload): Promise<WebhookResponse> {
  const db = supabaseAdmin();
  const saved = await db.from("contacts").upsert({ phone, name }, { onConflict: "phone" }).select("id, status").single().throwOnError();
  const contact = savedContactSchema.parse(saved.data);

  const { data } = await db
    .from("messages")
    .upsert({ id: messageId, contact_id: contact.id, direction: "inbound", body }, { ignoreDuplicates: true })
    .select("*")
    .maybeSingle()
    .throwOnError();
  // A Meta reenvia quando não recebe confirmação. Mensagem repetida volta vazia e não muda mais nada.
  if (data) await updateContact(contact, messageRowSchema.parse(data));

  return { contactId: contact.id };
}

/** Resposta do atendente. Devolve null se o contato não existe. */
export async function replyToContact(contactId: string, body: string): Promise<Message | null> {
  const db = supabaseAdmin();
  const found = await db.from("contacts").select("id, status").eq("id", contactId).maybeSingle().throwOnError();
  if (!found.data) return null;

  const { data } = await db.from("messages").insert({ contact_id: contactId, direction: "outbound", body }).select("*").single().throwOnError();
  const message = messageRowSchema.parse(data);
  await updateContact(savedContactSchema.parse(found.data), message);
  return message;
}

/** Histórico de quem volta ao simulador com o mesmo telefone. Devolve null se é a primeira vez. */
export async function findConversation(phone: string): Promise<Conversation | null> {
  const { data } = await supabaseAdmin().from("contacts").select("id").eq("phone", phone).maybeSingle().throwOnError();
  if (!data) return null;
  const { id } = savedContactSchema.pick({ id: true }).parse(data);
  return { contactId: id, messages: await listMessages(id) };
}

export async function listMessages(contactId: string): Promise<Message[]> {
  const { data } = await supabaseAdmin().from("messages").select("*").eq("contact_id", contactId).order("created_at").throwOnError();
  return z.array(messageRowSchema).parse(data);
}

/** Roda depois de salvar a mensagem, para o contato só subir na lista quando ela já existe. */
async function updateContact(contact: SavedContact, message: Message) {
  await supabaseAdmin()
    .from("contacts")
    .update({ status: statusAfterMessage(contact.status, message.direction), last_message_at: message.createdAt })
    .eq("id", contact.id)
    .throwOnError();
}
