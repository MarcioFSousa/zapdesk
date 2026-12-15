"use client";

import { useState } from "react";
import { sampleContacts, sampleMessages, sampleSuggestion } from "@/lib/sample-data";
import { Logo } from "@/components/Logo";
import { withViewTransition } from "@/lib/view-transition";
import type { Contact } from "@/schemas/contact";
import type { Message } from "@/schemas/message";
import { ContactList } from "./ContactList";
import { Conversation } from "./Conversation";

export function Crm() {
  const [contacts, setContacts] = useState(sampleContacts);
  const [messages, setMessages] = useState(sampleMessages);
  const [chosenId, setChosenId] = useState<string | null>(null);

  // Datas ISO em UTC ordenam corretamente como texto.
  const sortedContacts = contacts.toSorted((a, b) => b.lastMessageAt.localeCompare(a.lastMessageAt));
  // As mensagens estão em ordem cronológica, então o Map termina com a última de cada contato.
  const lastMessages = new Map(messages.map((message) => [message.contactId, message]));
  // Sem escolha do atendente, o CRM abre na conversa mais recente.
  const selected = sortedContacts.find((contact) => contact.id === chosenId) ?? sortedContacts.at(0);

  function reply(body: string) {
    if (!selected) return;
    const message: Message = {
      id: crypto.randomUUID(),
      contactId: selected.id,
      direction: "outbound",
      body,
      createdAt: new Date().toISOString(),
    };
    withViewTransition(() => {
      setMessages((current) => [...current, message]);
      updateSelected({ lastMessageAt: message.createdAt });
    });
  }

  // Simula a espera do modelo até a rota de sugestão existir.
  function suggestSample() {
    return new Promise<string>((resolve) => setTimeout(() => resolve(sampleSuggestion), 900));
  }

  function updateSelected(changes: Partial<Pick<Contact, "status" | "lastMessageAt">>) {
    setContacts((current) => current.map((contact) => (contact.id === selected?.id ? { ...contact, ...changes } : contact)));
  }

  return (
    <section
      aria-label="CRM"
      className="grid h-full grid-rows-[auto_1fr] overflow-hidden bg-side md:grid-cols-[16rem_1fr] md:grid-rows-1 xl:grid-cols-[19rem_1fr]"
    >
      <aside className="flex min-h-0 flex-col max-md:max-h-72 max-md:border-b max-md:border-line">
        <header className="flex items-center gap-2.5 px-5 pt-4 pb-3">
          <Logo className="size-7 rounded-lg" />
          <h1 className="font-display text-lg font-bold tracking-tight">zapdesk</h1>
        </header>
        <p className="flex items-center justify-between px-5 pt-1 pb-2 text-xs font-medium text-muted">
          Conversas
          <span className="rounded-full bg-surface px-1.5 font-mono text-[11px] text-ink shadow-raised">{contacts.length}</span>
        </p>
        <ContactList
          contacts={sortedContacts}
          lastMessages={lastMessages}
          selectedId={selected?.id ?? null}
          onSelect={setChosenId}
        />
      </aside>
      {/* A conversa fica num painel que flutua sobre a moldura da barra lateral. */}
      <div className="flex min-h-0 md:p-2 md:pl-0">
        <div className="flex min-h-0 flex-1 overflow-hidden bg-surface md:rounded-2xl md:shadow-panel">
          {selected ? (
            <Conversation
              key={selected.id}
              contact={selected}
              messages={messages.filter((message) => message.contactId === selected.id)}
              onReply={reply}
              onStatusChange={(status) => updateSelected({ status })}
              onSuggest={suggestSample}
            />
          ) : (
            <p className="m-auto p-6 text-muted">Escolha uma conversa para ver o histórico.</p>
          )}
        </div>
      </div>
    </section>
  );
}
