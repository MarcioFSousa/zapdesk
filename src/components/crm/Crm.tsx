"use client";

import { useState } from "react";
import { formatCount } from "@/lib/format";
import { sampleContacts, sampleMessages, sampleSuggestion } from "@/lib/sample-data";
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
      className="grid h-full grid-rows-[auto_1fr] overflow-hidden bg-surface md:grid-cols-[20rem_1fr] md:grid-rows-1"
    >
      <aside className="flex min-h-0 flex-col border-line bg-side max-md:max-h-72 max-md:border-b md:border-r">
        <header className="flex items-baseline justify-between px-5 py-4">
          <h1 className="font-display text-xl font-bold tracking-tight text-petrol">zapdesk</h1>
          <span className="font-mono text-xs text-muted">{formatCount(contacts.length, "conversa", "conversas")}</span>
        </header>
        <ContactList
          contacts={sortedContacts}
          lastMessages={lastMessages}
          selectedId={selected?.id ?? null}
          onSelect={setChosenId}
        />
      </aside>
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
    </section>
  );
}
