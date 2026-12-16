"use server";

import { readEnv } from "@/lib/env";
import { contactSchema } from "@/schemas/contact";
import { webhookPayloadSchema, webhookResponseSchema, type WebhookPayload, type WebhookResponse } from "@/schemas/webhook";
import { findConversation, markAsRead } from "@/services/messages";

/** Faz o papel da Meta: roda no servidor, guarda o segredo e entrega no webhook, que é quem valida os dados. */
export async function sendToWebhook(message: WebhookPayload): Promise<WebhookResponse | null> {
  try {
    const { WEBHOOK_URL, WEBHOOK_SECRET } = readEnv();
    const response = await fetch(WEBHOOK_URL, {
      method: "POST",
      headers: { "content-type": "application/json", "x-webhook-secret": WEBHOOK_SECRET },
      body: JSON.stringify(message),
    });
    if (!response.ok) throw new Error(`Webhook respondeu ${response.status}`);
    return webhookResponseSchema.parse(await response.json());
  } catch (error) {
    console.error("Falha ao entregar a mensagem do simulador", error);
    return null;
  }
}

/** O que o aparelho já teria guardado: a conversa deste telefone com a loja. */
export async function openConversation(phone: string) {
  return findConversation(webhookPayloadSchema.shape.phone.parse(phone));
}

/** O cliente viu a resposta da loja. Na integração real, a Meta avisa isso pelo webhook. */
export async function confirmRead(contactId: string) {
  return markAsRead(contactSchema.shape.id.parse(contactId), "customer");
}
