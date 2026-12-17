import { z } from "zod";
import { normalizePhone } from "@/lib/phone";
import { messageBodySchema } from "./message";

export const webhookPayloadSchema = z.object({
  messageId: z.uuid(),
  name: z.string().trim().min(1, "Informe o nome").max(100, "Nome muito longo"),
  phone: z.string().transform((value, context) => {
    const phone = normalizePhone(value);
    if (phone) return phone;
    context.addIssue({ code: "custom", message: "Use um celular do Brasil com DDD" });
    return z.NEVER;
  }),
  body: messageBodySchema,
});
export type WebhookPayload = z.infer<typeof webhookPayloadSchema>;

export const webhookResponseSchema = z.object({ contactId: z.uuid() });
export type WebhookResponse = z.infer<typeof webhookResponseSchema>;
