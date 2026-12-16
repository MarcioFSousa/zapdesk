import { z } from "zod";
import { contactListSchema, contactSchema, type ContactStatus } from "@/schemas/contact";
import { messageSchema, suggestionSchema } from "@/schemas/message";

/** Erro que a API explicou, com um texto pronto para mostrar ao atendente. */
export class ApiError extends Error {}

async function request<Data>(schema: z.ZodType<Data>, path: string, method = "GET", body?: unknown): Promise<Data> {
  const response = await fetch(`/api/contacts${path}`, {
    method,
    headers: { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const json: unknown = await response.json();
  if (!response.ok) throw new ApiError(z.object({ error: z.string() }).parse(json).error);
  return schema.parse(json);
}

export const api = {
  contacts: () => request(contactListSchema, ""),
  messages: (contactId: string) => request(z.array(messageSchema), `/${contactId}/messages`),
  reply: (contactId: string, body: string) => request(messageSchema, `/${contactId}/messages`, "POST", { body }),
  markAsRead: (contactId: string) => request(contactSchema, `/${contactId}/read`, "POST"),
  changeStatus: (contactId: string, status: ContactStatus) => request(contactSchema, `/${contactId}/status`, "PATCH", { status }),
  suggestReply: (contactId: string) => request(suggestionSchema, `/${contactId}/suggestion`, "POST"),
};
