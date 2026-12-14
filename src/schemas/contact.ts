import { z } from "zod";

export const contactStatusSchema = z.enum(["novo", "em_atendimento", "fechado"]);
export type ContactStatus = z.infer<typeof contactStatusSchema>;

export const contactSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  phone: z.string(),
  status: contactStatusSchema,
  lastMessageAt: z.iso.datetime(),
  createdAt: z.iso.datetime(),
});
export type Contact = z.infer<typeof contactSchema>;
