"use client";

import { Repeat2 } from "lucide-react";
import { useState } from "react";
import { Composer } from "@/components/chat/Composer";
import { MessageList } from "@/components/chat/MessageList";
import { formatPhone } from "@/lib/format";
import type { Message } from "@/schemas/message";

type Customer = { name: string; phone: string };

export function Simulator() {
  const [customer, setCustomer] = useState<Customer | null>(null);

  return (
    <section aria-label="Simulador de WhatsApp" className="grid h-full place-items-center overflow-hidden bg-stage p-6">
      <div className="relative h-[42rem] max-h-full w-full max-w-[21rem] rounded-[3rem] bg-bezel p-2.5 shadow-[0_40px_80px_-30px_rgb(16_35_26/0.45)]">
        <span aria-hidden className="absolute top-5 left-1/2 z-10 h-6 w-24 -translate-x-1/2 rounded-full bg-bezel" />
        <div className="h-full overflow-hidden rounded-[2.4rem] bg-wallpaper">
          {customer ? (
            <Chat customer={customer} onLeave={() => setCustomer(null)} />
          ) : (
            <IdentifyForm onSubmit={setCustomer} />
          )}
        </div>
      </div>
    </section>
  );
}

function Chat({ customer, onLeave }: { customer: Customer; onLeave: () => void }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");

  function send() {
    setMessages((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        contactId: crypto.randomUUID(),
        direction: "inbound",
        body: draft.trim(),
        createdAt: new Date().toISOString(),
      },
    ]);
    setDraft("");
  }

  return (
    <div className="flex h-full animate-pane-in flex-col">
      <header className="flex items-center gap-3 bg-petrol px-4 pt-12 pb-3 text-white">
        <span className="grid size-9 place-items-center rounded-full bg-white/15 font-display font-semibold">z</span>
        <div className="flex-1 leading-tight">
          <p className="font-medium">zapdesk</p>
          <p className="text-xs text-white/75">online</p>
        </div>
        <button type="button" onClick={onLeave} className="press inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs text-white/80 hover:text-white">
          <Repeat2 aria-hidden className="size-3.5" />
          Trocar contato
        </button>
      </header>
      <p className="mx-auto mt-3 max-w-[85%] rounded-lg bg-notice px-3 py-1.5 text-center text-xs text-atendimento shadow-sm">
        Conversando como {customer.name}, <span className="font-mono whitespace-nowrap">{formatPhone(customer.phone)}</span>
      </p>
      {messages.length === 0 ? (
        <p className="m-auto max-w-56 text-center text-sm text-muted">Sua mensagem chega direto no CRM da loja.</p>
      ) : (
        <MessageList messages={messages} ownDirection="inbound" tone="phone" />
      )}
      <Composer value={draft} onChange={setDraft} onSend={send} placeholder="Mensagem" tone="phone" />
    </div>
  );
}

function IdentifyForm({ onSubmit }: { onSubmit: (customer: Customer) => void }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  return (
    <form
      className="flex h-full animate-pane-in flex-col bg-surface px-6 pt-16 pb-8"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit({ name: name.trim(), phone: phone.trim() });
      }}
    >
      <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
        <span className="mb-2 grid size-16 place-items-center rounded-full bg-petrol font-display text-2xl font-semibold text-white">
          z
        </span>
        <h2 className="font-display text-2xl leading-tight font-semibold text-balance">Fale com a loja pelo WhatsApp</h2>
        <p className="text-sm text-balance text-muted">Seu nome e telefone identificam a conversa no CRM.</p>
      </div>
      <div className="flex flex-col gap-3">
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Nome
          <input
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            autoComplete="name"
            className="h-11 rounded-xl bg-side px-3 text-[15px] font-normal ring-1 ring-line"
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Telefone com DDD
          <input
            required
            type="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            autoComplete="tel"
            placeholder="11 98765-4321"
            className="h-11 rounded-xl bg-side px-3 font-mono text-[15px] font-normal ring-1 ring-line placeholder:text-muted"
          />
        </label>
        <button type="submit" className="press mt-2 h-11 rounded-full bg-petrol font-medium text-white">
          Começar conversa
        </button>
      </div>
    </form>
  );
}
