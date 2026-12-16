import { contactNotFound, handleErrors, isUuid } from "@/lib/http";
import { markAsRead } from "@/services/messages";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isUuid(id)) return contactNotFound();

  return handleErrors("marcar como lida", async () => {
    const contact = await markAsRead(id, "agent");
    return contact ? Response.json(contact) : contactNotFound();
  });
}
