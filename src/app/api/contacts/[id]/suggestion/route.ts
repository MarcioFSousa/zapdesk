import { contactNotFound, handleErrors, isUuid } from "@/lib/http";
import { suggestReply } from "@/services/suggestion";

const failures = {
  not_found: { status: 404, error: "Conversa não encontrada." },
  limit_reached: { status: 429, error: "Limite de sugestões atingido. Tente de novo em uma hora." },
  model_failed: { status: 502, error: "A IA não respondeu. Tente de novo." },
  no_key: { status: 503, error: "A sugestão precisa de uma chave de IA. Veja como configurar no README." },
};

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isUuid(id)) return contactNotFound();

  return handleErrors("sugerir resposta", async () => {
    const result = await suggestReply(id);
    if (result.ok) return Response.json({ text: result.text });

    const { status, error } = failures[result.reason];
    return Response.json({ error }, { status });
  });
}
