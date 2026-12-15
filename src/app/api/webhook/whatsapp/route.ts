import { createHash, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { readEnv } from "@/lib/env";
import { webhookPayloadSchema } from "@/schemas/webhook";
import { receiveMessage } from "@/services/messages";

export async function POST(request: Request) {
  try {
    const secret = request.headers.get("x-webhook-secret") ?? "";
    if (!sameSecret(secret, readEnv().WEBHOOK_SECRET)) {
      return Response.json({ error: "Segredo inválido" }, { status: 401 });
    }

    const json: unknown = await request.json().catch(() => null);
    const payload = webhookPayloadSchema.safeParse(json);
    if (!payload.success) {
      return Response.json({ error: "Dados inválidos", fields: z.flattenError(payload.error).fieldErrors }, { status: 400 });
    }

    return Response.json(await receiveMessage(payload.data), { status: 201 });
  } catch (error) {
    console.error("Falha ao receber mensagem no webhook", error);
    return Response.json({ error: "Não foi possível salvar a mensagem" }, { status: 500 });
  }
}

// Tempo constante: a demora da resposta não entrega quantos caracteres do segredo estão certos.
function sameSecret(received: string, expected: string) {
  const hash = (text: string) => createHash("sha256").update(text).digest();
  return timingSafeEqual(hash(received), hash(expected));
}
