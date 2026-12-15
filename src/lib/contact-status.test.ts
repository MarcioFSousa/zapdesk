import { describe, expect, it } from "vitest";
import { canChangeStatus, statusAfterMessage } from "./contact-status";

describe("canChangeStatus", () => {
  it.each([
    ["novo", "em_atendimento"],
    ["novo", "fechado"],
    ["em_atendimento", "fechado"],
    ["fechado", "em_atendimento"],
  ] as const)("permite %s → %s", (from, to) => {
    expect(canChangeStatus(from, to)).toBe(true);
  });

  it.each([
    ["em_atendimento", "novo"],
    ["fechado", "novo"],
    ["novo", "novo"],
  ] as const)("recusa %s → %s", (from, to) => {
    expect(canChangeStatus(from, to)).toBe(false);
  });
});

describe("statusAfterMessage", () => {
  it("a primeira resposta do CRM inicia o atendimento", () => {
    expect(statusAfterMessage("novo", "outbound")).toBe("em_atendimento");
  });

  it("mensagem do cliente reabre a conversa fechada", () => {
    expect(statusAfterMessage("fechado", "inbound")).toBe("em_atendimento");
  });

  it.each([
    ["novo", "inbound"],
    ["em_atendimento", "inbound"],
    ["em_atendimento", "outbound"],
    ["fechado", "outbound"],
  ] as const)("nos outros casos o status não muda: %s, %s", (status, direction) => {
    expect(statusAfterMessage(status, direction)).toBe(status);
  });
});
