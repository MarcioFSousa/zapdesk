import "server-only";
import { z } from "zod";
import { statusAfterMessage } from "@/lib/contact-status";
import { supabaseAdmin } from "@/lib/supabase";
import { contactSchema } from "@/schemas/contact";
import type { WebhookPayload, WebhookResponse } from "@/schemas/webhook";

const savedContact = contactSchema.pick({ id: true, status: true });
const savedMessage = z.object({ created_at: z.string() });

/** Mensagem que chega do cliente: cria o contato pelo telefone, ou atualiza o nome se ele já existe. */
export async function receiveMessage({ messageId, name, phone, body }: WebhookPayload): Promise<WebhookResponse> {
  const db = supabaseAdmin();

  const contactResult = await db
    .from("contacts")
    .upsert({ phone, name }, { onConflict: "phone" })
    .select("id, status")
    .single()
    .throwOnError();
  const contact = savedContact.parse(contactResult.data);

  const messageResult = await db
    .from("messages")
    .upsert({ id: messageId, contact_id: contact.id, direction: "inbound", body }, { ignoreDuplicates: true })
    .select("created_at")
    .maybeSingle()
    .throwOnError();
  // A Meta reenvia quando não recebe confirmação. Mensagem repetida volta vazia e não muda mais nada.
  if (!messageResult.data) return { contactId: contact.id };
  const message = savedMessage.parse(messageResult.data);

  // Por último, para o contato só subir na lista quando a mensagem já existe.
  await db
    .from("contacts")
    .update({ status: statusAfterMessage(contact.status, "inbound"), last_message_at: message.created_at })
    .eq("id", contact.id)
    .throwOnError();

  return { contactId: contact.id };
}
