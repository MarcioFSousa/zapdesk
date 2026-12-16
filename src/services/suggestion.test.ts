import { generateText } from "ai";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { suggestReply } from "./suggestion";

vi.mock("server-only", () => ({}));
vi.mock("ai", () => ({ generateText: vi.fn() }));
vi.mock("@/lib/env", () => ({ readEnv: () => ({ GOOGLE_VERTEX_API_KEY: "chave-de-teste" }) }));
vi.mock("./messages", () => ({ listMessages: async () => [{ direction: "inbound", body: "Oi!" }] }));
vi.mock("@/lib/supabase", () => {
  const done = { throwOnError: async () => ({ count: 0 }) };
  return { supabaseAdmin: () => ({ from: () => ({ select: () => ({ gte: () => done }), insert: () => done }) }) };
});

const answer = { text: " Olá! " } as Awaited<ReturnType<typeof generateText>>;

describe("suggestReply", () => {
  beforeEach(() => {
    vi.mocked(generateText).mockReset();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("tenta de novo quando o modelo demora demais", async () => {
    vi.mocked(generateText).mockRejectedValueOnce(new Error("timeout")).mockResolvedValueOnce(answer);

    expect(await suggestReply("ana")).toEqual({ ok: true, text: "Olá!" });
  });

  it("desiste depois da segunda falha", async () => {
    vi.mocked(generateText).mockRejectedValue(new Error("timeout"));

    expect(await suggestReply("ana")).toEqual({ ok: false, reason: "model_failed" });
    expect(generateText).toHaveBeenCalledTimes(2);
  });
});
