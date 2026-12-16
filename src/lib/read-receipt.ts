import type { Message, MessageDirection } from "@/schemas/message";

/** Lida é a mensagem criada até a hora em que o outro lado leu. Datas ISO em UTC comparam corretamente como texto. */
export function isRead(message: Message, readAt: string | null): boolean {
  return readAt !== null && message.createdAt <= readAt;
}

/** Última mensagem recebida, se ainda não foi lida. */
export function lastUnreadId(messages: Message[], received: MessageDirection, readAt: string | null): string | undefined {
  const last = messages.findLast((message) => message.direction === received);
  return last && !isRead(last, readAt) ? last.id : undefined;
}
