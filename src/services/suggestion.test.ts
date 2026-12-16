import { beforeEach, describe, expect, it, vi } from "vitest";
import { suggestReply } from "./suggestion";

const generateText = vi.hoisted(() => vi.fn());

vi.mock("server-only", () => ({}));
vi.mock("ai", () => ({ generateText }));
vi.mock("@/lib/env", () => ({ readEnv: () => ({ GOOGLE_VERTEX_API_KEY: "chave-de-teste" }) }));
vi.mock("./messages", () => ({ listMessages: async () => [{ direction: "inbound", body: "Oi!" }] }));
vi.mock("@/lib/supabase", () => {
  const done = { throwOnError: async () => ({ count: 0 }) };
  return { supabaseAdmin: () => ({ from: () => ({ select: () => ({ gte: () => done }), insert: () => done }) }) };
});

describe("suggestReply", () => {
  beforeEach(() => {
    generateText.mockReset();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("tenta de novo quando o modelo demora demais", async () => {
    generateText.mockRejectedValueOnce(new Error("timeout")).mockResolvedValueOnce({ text: " Olá! " });

    expect(await suggestReply("ana")).toEqual({ ok: true, text: "Olá!" });
  });

  it("desiste depois da segunda falha", async () => {
    generateText.mockRejectedValue(new Error("timeout"));

    expect(await suggestReply("ana")).toEqual({ ok: false, reason: "model_failed" });
    expect(generateText).toHaveBeenCalledTimes(2);
  });
});
