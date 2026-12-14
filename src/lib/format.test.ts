import { describe, expect, it } from "vitest";
import { formatCount, formatDate, formatDay, formatInitials, formatPhone, formatTime } from "./format";

describe("formatPhone", () => {
  it("formata celular brasileiro em E.164", () => {
    expect(formatPhone("+5511987654321")).toBe("+55 11 98765-4321");
  });

  it("formata fixo brasileiro em E.164", () => {
    expect(formatPhone("+551133334444")).toBe("+55 11 3333-4444");
  });

  it("devolve números de outros países sem alteração", () => {
    expect(formatPhone("+14155550123")).toBe("+14155550123");
  });
});

describe("formatTime", () => {
  it("mostra hora e minuto no fuso de São Paulo", () => {
    expect(formatTime("2026-12-14T13:05:00Z")).toBe("10:05");
  });
});

describe("formatDate", () => {
  it("mostra a data no fuso de São Paulo", () => {
    expect(formatDate("2026-12-14T13:05:00Z")).toBe("14/12/2026");
  });

  it("considera o fuso na virada do dia", () => {
    expect(formatDate("2026-12-15T01:30:00Z")).toBe("14/12/2026");
  });
});

describe("formatCount", () => {
  it("usa o singular para um item", () => {
    expect(formatCount(1, "conversa", "conversas")).toBe("1 conversa");
  });

  it("usa o plural para zero ou mais de um item", () => {
    expect(formatCount(0, "conversa", "conversas")).toBe("0 conversas");
    expect(formatCount(3, "conversa", "conversas")).toBe("3 conversas");
  });
});

describe("formatDay", () => {
  it("mostra dia e mês por extenso no fuso de São Paulo", () => {
    expect(formatDay("2026-12-14T13:05:00Z")).toBe("14 de dezembro");
  });
});

describe("formatInitials", () => {
  it("usa a primeira letra do primeiro e do último nome", () => {
    expect(formatInitials("ana maria ribeiro")).toBe("AR");
  });

  it("usa uma letra para nome único", () => {
    expect(formatInitials("Ana")).toBe("A");
  });

  it("ignora espaços extras", () => {
    expect(formatInitials("  Bruno   Matos ")).toBe("BM");
  });
});
