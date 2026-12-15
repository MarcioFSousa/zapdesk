import { describe, expect, it } from "vitest";
import { normalizePhone } from "./phone";

describe("normalizePhone", () => {
  it.each([
    ["11987654321", "+5511987654321"],
    ["(11) 98765-4321", "+5511987654321"],
    ["011 98765-4321", "+5511987654321"],
    ["1133334444", "+551133334444"],
  ])("assume Brasil quando falta o código do país: %s", (input, expected) => {
    expect(normalizePhone(input)).toBe(expected);
  });

  it.each([
    ["+55 11 98765-4321", "+5511987654321"],
    ["5511987654321", "+5511987654321"],
    ["+351 912 345 678", "+351912345678"],
  ])("mantém o código do país informado: %s", (input, expected) => {
    expect(normalizePhone(input)).toBe(expected);
  });

  it("não confunde o DDD 55 com o código do Brasil", () => {
    expect(normalizePhone("55 99876-5432")).toBe("+5555998765432");
  });

  it.each(["", "abc", "98765-4321", "11 9876a-4321", "+55 11 98765", "11 88765-43210"])("recusa o que não é telefone: %j", (input) => {
    expect(normalizePhone(input)).toBeNull();
  });
});
