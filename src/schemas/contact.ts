import { z } from "zod";
import { messageSchema } from "./message";

export const contactStatusSchema = z.enum(["novo", "em_atendimento", "fechado"]);
export type ContactStatus = z.infer<typeof contactStatusSchema>;

export const statusChangeSchema = z.object({ status: contactStatusSchema });

export const contactSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  phone: z.string(),
  status: contactStatusSchema,
  lastMessageAt: z.iso.datetime({ offset: true }),
  createdAt: z.iso.datetime({ offset: true }),
});
export type Contact = z.infer<typeof contactSchema>;

/** Linha da tabela, como chega do banco e do tempo real. */
export const contactRowSchema = contactSchema
  .pick({ id: true, name: true, phone: true, status: true })
  .extend({ last_message_at: z.iso.datetime({ offset: true }), created_at: z.iso.datetime({ offset: true }) })
  .transform(({ last_message_at, created_at, ...contact }): Contact => ({ ...contact, lastMessageAt: last_message_at, createdAt: created_at }));

export const contactListSchema = z.object({ contacts: z.array(contactSchema), lastMessages: z.array(messageSchema) });
export type ContactList = z.infer<typeof contactListSchema>;
