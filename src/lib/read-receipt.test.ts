import { describe, expect, it } from "vitest";
import type { Message } from "@/schemas/message";
import { isRead, lastUnreadId } from "./read-receipt";

const message = (id: string, direction: Message["direction"], createdAt: string): Message => ({ id, contactId: "ana", direction, body: "Oi", createdAt });

const messages = [
  message("a", "inbound", "2026-12-16T12:00:00+00:00"),
  message("b", "inbound", "2026-12-16T12:00:00.5+00:00"),
  message("c", "outbound", "2026-12-16T12:01:00+00:00"),
];

describe("isRead", () => {
  it("conta como lida a mensagem criada até a hora da leitura", () => {
    expect(messages.map((item) => isRead(item, "2026-12-16T12:00:00.5+00:00"))).toEqual([true, true, false]);
  });

  it("nada foi lido enquanto o outro lado não abriu a conversa", () => {
    expect(isRead(messages[0], null)).toBe(false);
  });
});

describe("lastUnreadId", () => {
  it("devolve a última mensagem recebida que ainda não foi lida", () => {
    expect(lastUnreadId(messages, "inbound", null)).toBe("b");
    expect(lastUnreadId(messages, "inbound", "2026-12-16T12:00:00+00:00")).toBe("b");
  });

  it("não devolve nada se a última já foi lida ou se não há mensagem", () => {
    expect(lastUnreadId(messages, "inbound", "2026-12-16T12:00:00.5+00:00")).toBeUndefined();
    expect(lastUnreadId([], "inbound", null)).toBeUndefined();
  });
});
