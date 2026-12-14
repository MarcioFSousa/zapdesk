"use client";

import { useState } from "react";
import { Composer } from "@/components/chat/Composer";
import { MessageList } from "@/components/chat/MessageList";
import { formatPhone } from "@/lib/format";
import type { Message } from "@/schemas/message";

type Customer = { name: string; phone: string };

export function Simulator() {
  const [customer, setCustomer] = useState<Customer | null>(null);

  return (
    <section aria-label="Simulador de WhatsApp" className="grid h-full place-items-center bg-forest p-6 lg:p-10">
      <div className="h-[44rem] max-h-full w-full max-w-sm overflow-hidden rounded-[2.5rem] bg-forest-deep/60 shadow-[0_30px_60px_-20px_rgb(0_0_0/0.5)] ring-8 ring-forest-deep">
        {customer ? (
          <Chat customer={customer} onLeave={() => setCustomer(null)} />
        ) : (
          <IdentifyForm onSubmit={setCustomer} />
        )}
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
      <header className="flex items-center gap-3 bg-forest-deep px-4 py-3 text-surface">
        <span className="grid size-9 place-items-center rounded-full bg-amber font-display font-semibold text-ink">
          z
        </span>
        <div className="flex-1 leading-tight">
          <p className="font-medium">zapdesk</p>
          <p className="text-xs text-sage">online</p>
        </div>
        <button type="button" onClick={onLeave} className="press rounded-full px-3 py-1.5 text-xs text-sage hover:text-surface">
          Trocar contato
        </button>
      </header>
      <p className="mx-auto mt-3 rounded-lg bg-forest-deep/80 px-3 py-1.5 text-center text-xs text-sage">
        Conversando como {customer.name}, <span className="font-mono">{formatPhone(customer.phone)}</span>
      </p>
      {messages.length === 0 ? (
        <p className="m-auto max-w-56 text-center text-sm text-sage">Sua mensagem chega direto no CRM da loja.</p>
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
      className="flex h-full animate-pane-in flex-col justify-end gap-4 p-6 text-surface"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit({ name: name.trim(), phone: phone.trim() });
      }}
    >
      <h2 className="font-display text-3xl leading-none font-semibold">Fale com a loja pelo WhatsApp</h2>
      <p className="text-sm text-sage">Seu nome e telefone identificam a conversa no CRM.</p>
      <label className="flex flex-col gap-1.5 text-sm">
        Nome
        <input
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          autoComplete="name"
          className="h-11 rounded-xl bg-surface px-3 text-[15px] text-ink"
        />
      </label>
      <label className="flex flex-col gap-1.5 text-sm">
        Telefone com DDD
        <input
          required
          type="tel"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          autoComplete="tel"
          placeholder="11 98765-4321"
          className="h-11 rounded-xl bg-surface px-3 font-mono text-[15px] text-ink placeholder:text-muted"
        />
      </label>
      <button type="submit" className="press h-11 rounded-full bg-amber font-medium text-ink">
        Começar conversa
      </button>
    </form>
  );
}
