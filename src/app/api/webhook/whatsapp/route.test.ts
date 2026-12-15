import { beforeEach, describe, expect, it, vi } from "vitest";
import { receiveMessage } from "@/services/messages";
import { POST } from "./route";

vi.mock("@/lib/env", () => ({ readEnv: () => ({ WEBHOOK_SECRET: "segredo-de-teste" }) }));
vi.mock("@/services/messages", () => ({ receiveMessage: vi.fn() }));

const messageId = "a1b2c3d4-0001-4000-8000-000000000001";
const saved = { contactId: "6f1c2a9e-1b7d-4c3e-9a51-2f8d7e6b4a10" };
const payload = { messageId, name: " Ana Ribeiro ", phone: "(11) 98765-4321", body: " Oi! " };

function post(body: string, secret = "segredo-de-teste") {
  return POST(new Request("http://localhost/api/webhook/whatsapp", { method: "POST", headers: { "x-webhook-secret": secret }, body }));
}

describe("POST /api/webhook/whatsapp", () => {
  beforeEach(() => {
    vi.mocked(receiveMessage).mockReset().mockResolvedValue(saved);
  });

  it("salva a mensagem com os dados limpos e responde 201", async () => {
    const response = await post(JSON.stringify(payload));

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual(saved);
    expect(receiveMessage).toHaveBeenCalledWith({ messageId, name: "Ana Ribeiro", phone: "+5511987654321", body: "Oi!" });
  });

  it("recusa segredo errado com 401, sem salvar", async () => {
    const response = await post(JSON.stringify(payload), "outro");

    expect(response.status).toBe(401);
    expect(receiveMessage).not.toHaveBeenCalled();
  });

  it.each([
    ["messageId", { ...payload, messageId: "1" }],
    ["phone", { ...payload, phone: "123" }],
    ["name", { ...payload, name: "  " }],
    ["body", { ...payload, body: "" }],
    ["body", { ...payload, body: "a".repeat(4097) }],
  ])("recusa %s inválido com 400 e diz qual campo", async (field, invalid) => {
    const response = await post(JSON.stringify(invalid));

    expect(response.status).toBe(400);
    expect(await response.json()).toHaveProperty(["fields", field]);
    expect(receiveMessage).not.toHaveBeenCalled();
  });

  it("recusa corpo que não é JSON com 400", async () => {
    expect((await post("oi")).status).toBe(400);
  });

  it("responde 500 quando o banco falha, sem vazar o motivo", async () => {
    vi.spyOn(console, "error").mockImplementationOnce(() => {});
    vi.mocked(receiveMessage).mockRejectedValue(new Error("senha do banco"));
    const response = await post(JSON.stringify(payload));

    expect(response.status).toBe(500);
    expect(await response.text()).not.toContain("senha do banco");
  });
});
