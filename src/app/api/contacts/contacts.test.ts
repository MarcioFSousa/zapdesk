import { beforeEach, describe, expect, it, vi } from "vitest";
import { changeStatus, listContacts } from "@/services/contacts";
import { listMessages, replyToContact } from "@/services/messages";
import { GET as getMessages, POST as postReply } from "./[id]/messages/route";
import { PATCH as patchStatus } from "./[id]/status/route";
import { GET as getContacts } from "./route";

vi.mock("next/server", () => ({ connection: async () => {} }));
vi.mock("@/services/contacts", () => ({ listContacts: vi.fn(), changeStatus: vi.fn() }));
vi.mock("@/services/messages", () => ({ listMessages: vi.fn(), replyToContact: vi.fn() }));

const id = "6f1c2a9e-1b7d-4c3e-9a51-2f8d7e6b4a10";
const now = "2026-12-15T12:00:00+00:00";
const contact = { id, name: "Ana", phone: "+5511987654321", status: "fechado" as const, lastMessageAt: now, createdAt: now };
const message = { id: "a1b2c3d4-0001-4000-8000-000000000001", contactId: id, direction: "outbound" as const, body: "Oi!", createdAt: now };

const context = (contactId = id) => ({ params: Promise.resolve({ id: contactId }) });
const request = (method: string, body: unknown) => new Request("http://localhost", { method, body: JSON.stringify(body) });

beforeEach(() => {
  vi.resetAllMocks();
});

describe("GET /api/contacts", () => {
  it("devolve os contatos com a última mensagem de cada um", async () => {
    vi.mocked(listContacts).mockResolvedValue({ contacts: [contact], lastMessages: [message] });
    const response = await getContacts();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ contacts: [contact], lastMessages: [message] });
  });

  it("responde 500 quando o banco falha", async () => {
    vi.spyOn(console, "error").mockImplementationOnce(() => {});
    vi.mocked(listContacts).mockRejectedValue(new Error("fora do ar"));

    expect((await getContacts()).status).toBe(500);
  });
});

describe("/api/contacts/:id/messages", () => {
  it("GET devolve o histórico do contato", async () => {
    vi.mocked(listMessages).mockResolvedValue([message]);
    const response = await getMessages(new Request("http://localhost"), context());

    expect(await response.json()).toEqual([message]);
    expect(listMessages).toHaveBeenCalledWith(id);
  });

  it("POST salva a resposta e devolve a mensagem criada", async () => {
    vi.mocked(replyToContact).mockResolvedValue(message);
    const response = await postReply(request("POST", { body: " Oi! " }), context());

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual(message);
    expect(replyToContact).toHaveBeenCalledWith(id, "Oi!");
  });

  it("POST recusa resposta vazia com 400", async () => {
    expect((await postReply(request("POST", { body: "  " }), context())).status).toBe(400);
    expect(replyToContact).not.toHaveBeenCalled();
  });

  it("POST responde 404 para contato que não existe", async () => {
    vi.mocked(replyToContact).mockResolvedValue(null);

    expect((await postReply(request("POST", { body: "Oi" }), context())).status).toBe(404);
    expect((await postReply(request("POST", { body: "Oi" }), context("abc"))).status).toBe(404);
  });
});

describe("PATCH /api/contacts/:id/status", () => {
  it("muda o status e devolve o contato", async () => {
    vi.mocked(changeStatus).mockResolvedValue({ ok: true, contact });
    const response = await patchStatus(request("PATCH", { status: "fechado" }), context());

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(contact);
  });

  it.each([
    ["not_allowed", 409],
    ["not_found", 404],
  ] as const)("traduz %s para %i", async (reason, status) => {
    vi.mocked(changeStatus).mockResolvedValue({ ok: false, reason });

    expect((await patchStatus(request("PATCH", { status: "novo" }), context())).status).toBe(status);
  });

  it("recusa status desconhecido com 400", async () => {
    expect((await patchStatus(request("PATCH", { status: "arquivado" }), context())).status).toBe(400);
  });
});
