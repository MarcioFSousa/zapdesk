import { describe, expect, it } from "vitest";
import { maskPhone, normalizePhone } from "./phone";

describe("normalizePhone", () => {
  it.each([
    ["11987654321", "+5511987654321"],
    ["(11) 98765-4321", "+5511987654321"],
    ["011 98765-4321", "+5511987654321"],
    ["+55 11 98765-4321", "+5511987654321"],
    ["5511987654321", "+5511987654321"],
  ])("aceita celular do Brasil com DDD: %s", (input, expected) => {
    expect(normalizePhone(input)).toBe(expected);
  });

  it("não confunde o DDD 55 com o código do Brasil", () => {
    expect(normalizePhone("55 99876-5432")).toBe("+5555998765432");
  });

  it.each([
    ["", "vazio"],
    ["abc", "letras"],
    ["11 9876a-4321", "letra no meio"],
    ["98765-4321", "sem DDD"],
    ["+55 11 98765", "curto demais"],
    ["11 98765-43210", "longo demais"],
    ["(73) 6999-9999", "fixo, sem o 9"],
    ["(11) 3333-4444", "fixo"],
    ["(20) 98765-4321", "DDD que não existe"],
    ["(23) 98765-4321", "DDD que não existe"],
    ["+351 912 345 678", "número de fora"],
  ])("recusa %j (%s)", (input) => {
    expect(normalizePhone(input)).toBeNull();
  });
});

describe("maskPhone", () => {
  it.each([
    ["", ""],
    ["1", "(1"],
    ["11", "(11"],
    ["119", "(11) 9"],
    ["1198765", "(11) 98765"],
    ["11987654", "(11) 98765-4"],
    ["11987654321", "(11) 98765-4321"],
  ])("formata enquanto digita: %j", (input, expected) => {
    expect(maskPhone(input)).toBe(expected);
  });

  it("ignora o que não é número e para no 11º dígito", () => {
    expect(maskPhone("(11) 9a8765-43210")).toBe("(11) 98765-4321");
  });
});
