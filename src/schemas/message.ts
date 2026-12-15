import { z } from "zod";

export const messageDirectionSchema = z.enum(["inbound", "outbound"]);
export type MessageDirection = z.infer<typeof messageDirectionSchema>;

export const messageBodySchema = z.string().trim().min(1, "Escreva a mensagem").max(4096, "Mensagem muito longa");
export const replySchema = z.object({ body: messageBodySchema });
export const suggestionSchema = z.object({ text: z.string() });

export const messageSchema = z.object({
  id: z.uuid(),
  contactId: z.uuid(),
  direction: messageDirectionSchema,
  body: z.string(),
  createdAt: z.iso.datetime({ offset: true }),
});
export type Message = z.infer<typeof messageSchema>;

/** Linha da tabela, como chega do banco e do tempo real. */
export const messageRowSchema = z
  .object({ id: z.uuid(), contact_id: z.uuid(), direction: messageDirectionSchema, body: z.string(), created_at: z.iso.datetime({ offset: true }) })
  .transform((row): Message => ({ id: row.id, contactId: row.contact_id, direction: row.direction, body: row.body, createdAt: row.created_at }));
