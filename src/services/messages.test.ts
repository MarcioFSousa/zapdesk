import { beforeEach, describe, expect, it, vi } from "vitest";
import { receiveMessage, replyToContact } from "./messages";

const rpc = vi.hoisted(() => vi.fn());

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase", () => ({ supabaseAdmin: () => ({ rpc }) }));

const messageId = "a1b2c3d4-0001-4000-8000-000000000001";
const contactId = "6f1c2a9e-1b7d-4c3e-9a51-2f8d7e6b4a10";
const payload = { messageId, name: "Ana Ribeiro", phone: "+5511987654321", body: "Oi!" };
const row = { id: messageId, contact_id: contactId, direction: "outbound", body: "Olá!", created_at: "2026-12-29T16:00:00+00:00" };

/** O que o banco responde: `single` e `maybeSingle` terminam em `throwOnError`. */
function answer(throwOnError: () => Promise<{ data: unknown }>) {
  rpc.mockReturnValue({ single: () => ({ throwOnError }), maybeSingle: () => ({ throwOnError }) });
}

const info = vi.spyOn(console, "info");
const error = vi.spyOn(console, "error");

beforeEach(() => {
  rpc.mockReset();
  info.mockReset().mockImplementation(() => {});
  error.mockReset().mockImplementation(() => {});
});

describe("receiveMessage", () => {
  it("grava tudo numa chamada só ao banco", async () => {
    answer(async () => ({ data: { contact_id: contactId, status: "novo", duplicate: false } }));

    expect(await receiveMessage(payload)).toEqual({ contactId });
    expect(rpc).toHaveBeenCalledExactlyOnceWith("receive_message", {
      p_message_id: messageId,
      p_name: "Ana Ribeiro",
      p_phone: "+5511987654321",
      p_body: "Oi!",
    });
  });

  it("registra ids e status em JSON, sem telefone, nome nem texto", async () => {
    answer(async () => ({ data: { contact_id: contactId, status: "novo", duplicate: true } }));
    await receiveMessage(payload);

    expect(info).toHaveBeenCalledExactlyOnceWith(JSON.stringify({ event: "message_received", messageId, contactId, status: "novo", duplicate: true }));
  });

  it("na falha, registra o motivo e repassa o erro sem os dados do cliente", async () => {
    const failure = Object.assign(new Error("violates check constraint"), { details: "Failing row contains (+5511987654321, Oi!)" });
    answer(() => Promise.reject(failure));

    const thrown: unknown = await receiveMessage(payload).catch((reason: unknown) => reason);
    expect(thrown).toEqual(new Error("violates check constraint"));
    expect(thrown).not.toHaveProperty("details");
    expect(error).toHaveBeenCalledExactlyOnceWith(JSON.stringify({ event: "message_receive_failed", messageId, reason: "violates check constraint" }));
    expect(info).not.toHaveBeenCalled();
  });

  it("recusa resposta do banco fora do formato", async () => {
    answer(async () => ({ data: { contact_id: "1" } }));

    await expect(receiveMessage(payload)).rejects.toThrow();
  });
});

describe("replyToContact", () => {
  it("grava tudo numa chamada só e devolve a mensagem", async () => {
    answer(async () => ({ data: row }));

    expect(await replyToContact(contactId, "Olá!")).toEqual({ id: messageId, contactId, direction: "outbound", body: "Olá!", createdAt: row.created_at });
    expect(rpc).toHaveBeenCalledExactlyOnceWith("reply_to_contact", { p_contact_id: contactId, p_body: "Olá!" });
  });

  it("devolve null se o contato não existe", async () => {
    answer(async () => ({ data: null }));

    expect(await replyToContact(contactId, "Olá!")).toBeNull();
  });
});
