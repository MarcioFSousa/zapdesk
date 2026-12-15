import { contactNotFound, handleErrors, isUuid } from "@/lib/http";
import { statusChangeSchema } from "@/schemas/contact";
import { changeStatus } from "@/services/contacts";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isUuid(id)) return contactNotFound();

  const change = statusChangeSchema.safeParse(await request.json().catch(() => null));
  if (!change.success) return Response.json({ error: "Status inválido" }, { status: 400 });

  return handleErrors("mudar status", async () => {
    const result = await changeStatus(id, change.data.status);
    if (result.ok) return Response.json(result.contact);
    if (result.reason === "not_found") return contactNotFound();
    return Response.json({ error: "Mudança de status não permitida" }, { status: 409 });
  });
}
