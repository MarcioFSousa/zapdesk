import { describe, expect, it } from "vitest";
import { canChangeStatus } from "./contact-status";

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
