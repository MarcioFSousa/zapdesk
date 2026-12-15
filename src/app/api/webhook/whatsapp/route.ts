import { createHash, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { readEnv } from "@/lib/env";
import { handleErrors } from "@/lib/http";
import { webhookPayloadSchema } from "@/schemas/webhook";
import { receiveMessage } from "@/services/messages";

export function POST(request: Request) {
  return handleErrors("receber mensagem no webhook", async () => {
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
  });
}

// Tempo constante: a demora da resposta não entrega quantos caracteres do segredo estão certos.
function sameSecret(received: string, expected: string) {
  const hash = (text: string) => createHash("sha256").update(text).digest();
  return timingSafeEqual(hash(received), hash(expected));
}
