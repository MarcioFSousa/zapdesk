import { contactNotFound, handleErrors, isUuid } from "@/lib/http";
import { replySchema } from "@/schemas/message";
import { listMessages, replyToContact } from "@/services/messages";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  const { id } = await params;
  if (!isUuid(id)) return contactNotFound();
  return handleErrors("listar mensagens", async () => Response.json(await listMessages(id)));
}

export async function POST(request: Request, { params }: Context) {
  const { id } = await params;
  if (!isUuid(id)) return contactNotFound();

  const reply = replySchema.safeParse(await request.json().catch(() => null));
  if (!reply.success) return Response.json({ error: "Resposta inválida" }, { status: 400 });

  return handleErrors("responder contato", async () => {
    const message = await replyToContact(id, reply.data.body);
    return message ? Response.json(message, { status: 201 }) : contactNotFound();
  });
}
