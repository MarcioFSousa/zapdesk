import { z } from "zod";

/** Erro inesperado vira 500 sem detalhes para quem chamou. O motivo fica no log do servidor. */
export async function handleErrors(action: string, handler: () => Promise<Response>): Promise<Response> {
  try {
    return await handler();
  } catch (error) {
    console.error(`Falha ao ${action}`, error);
    return Response.json({ error: "Erro no servidor. Tente de novo." }, { status: 500 });
  }
}

export function contactNotFound() {
  return Response.json({ error: "Contato não encontrado" }, { status: 404 });
}

export function isUuid(value: string) {
  return z.uuid().safeParse(value).success;
}
