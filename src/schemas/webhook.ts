import { z } from "zod";
import { normalizePhone } from "@/lib/phone";

export const webhookPayloadSchema = z.object({
  messageId: z.uuid(),
  name: z.string().trim().min(1, "Informe o nome").max(100, "Nome muito longo"),
  phone: z.string().transform((value, context) => {
    const phone = normalizePhone(value);
    if (phone) return phone;
    context.addIssue({ code: "custom", message: "Telefone inválido" });
    return z.NEVER;
  }),
  body: z.string().trim().min(1, "Escreva a mensagem").max(4096, "Mensagem muito longa"),
});
export type WebhookPayload = z.infer<typeof webhookPayloadSchema>;

export const webhookResponseSchema = z.object({ contactId: z.uuid() });
export type WebhookResponse = z.infer<typeof webhookResponseSchema>;
