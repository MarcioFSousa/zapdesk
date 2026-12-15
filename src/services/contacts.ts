import "server-only";
import { z } from "zod";
import { canChangeStatus } from "@/lib/contact-status";
import { supabaseAdmin } from "@/lib/supabase";
import { contactRowSchema, type Contact, type ContactList, type ContactStatus } from "@/schemas/contact";
import { messageRowSchema } from "@/schemas/message";

type StatusChange = { ok: true; contact: Contact } | { ok: false; reason: "not_found" | "not_allowed" };

export async function listContacts(): Promise<ContactList> {
  const { data } = await supabaseAdmin()
    .from("contacts")
    .select("*, messages(*)")
    .order("last_message_at", { ascending: false })
    .order("created_at", { referencedTable: "messages", ascending: false })
    .limit(1, { referencedTable: "messages" })
    .throwOnError();

  return {
    contacts: z.array(contactRowSchema).parse(data),
    lastMessages: z.array(z.object({ messages: z.array(messageRowSchema) })).parse(data).flatMap((row) => row.messages),
  };
}

export async function changeStatus(id: string, status: ContactStatus): Promise<StatusChange> {
  const db = supabaseAdmin();
  const found = await db.from("contacts").select("*").eq("id", id).maybeSingle().throwOnError();
  if (!found.data) return { ok: false, reason: "not_found" };

  const contact = contactRowSchema.parse(found.data);
  if (!canChangeStatus(contact.status, status)) return { ok: false, reason: "not_allowed" };

  // Só grava se o status ainda for o que foi lido: outro atendente pode ter mudado no meio.
  const updated = await db
    .from("contacts")
    .update({ status })
    .eq("id", id)
    .eq("status", contact.status)
    .select("*")
    .maybeSingle()
    .throwOnError();
  return updated.data ? { ok: true, contact: contactRowSchema.parse(updated.data) } : { ok: false, reason: "not_allowed" };
}
