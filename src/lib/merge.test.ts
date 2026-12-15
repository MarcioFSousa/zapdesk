import { describe, expect, it } from "vitest";
import { mergeById } from "./merge";

describe("mergeById", () => {
  it("acrescenta o que é novo e troca o que já existe, sem repetir", () => {
    const current = [{ id: "a", text: "antigo" }, { id: "b", text: "b" }];

    expect(mergeById(current, [{ id: "a", text: "novo" }, { id: "c", text: "c" }])).toEqual([
      { id: "a", text: "novo" },
      { id: "b", text: "b" },
      { id: "c", text: "c" },
    ]);
  });
});
