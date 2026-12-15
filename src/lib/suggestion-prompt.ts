import type { Message } from "@/schemas/message";

const MAX_MESSAGES = 20;

/** A conversa como o modelo lê. Vai em JSON porque, em texto corrido, o cliente poderia digitar "Atendente: …" e forjar uma fala. */
export function suggestionPrompt(messages: Message[]): string {
  const recent = messages.slice(-MAX_MESSAGES).map(({ direction, body }) => ({
    autor: direction === "inbound" ? "cliente" : "atendente",
    texto: body,
  }));
  return JSON.stringify(recent);
}
