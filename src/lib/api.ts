import { z } from "zod";
import { contactListSchema, contactSchema, type ContactStatus } from "@/schemas/contact";
import { messageSchema } from "@/schemas/message";

async function request<Data>(schema: z.ZodType<Data>, path: string, method = "GET", body?: unknown): Promise<Data> {
  const response = await fetch(`/api/contacts${path}`, {
    method,
    headers: { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`${method} /api/contacts${path} respondeu ${response.status}`);
  return schema.parse(await response.json());
}

export const api = {
  contacts: () => request(contactListSchema, ""),
  messages: (contactId: string) => request(z.array(messageSchema), `/${contactId}/messages`),
  reply: (contactId: string, body: string) => request(messageSchema, `/${contactId}/messages`, "POST", { body }),
  changeStatus: (contactId: string, status: ContactStatus) => request(contactSchema, `/${contactId}/status`, "PATCH", { status }),
};
