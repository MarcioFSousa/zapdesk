"use client";

import { useState } from "react";
import { sampleContacts, sampleMessages, sampleSuggestion } from "@/lib/sample-data";
import type { ContactStatus } from "@/schemas/contact";
import type { Message } from "@/schemas/message";
import { ContactList } from "./ContactList";
import { Conversation } from "./Conversation";

export function Crm() {
  const [contacts, setContacts] = useState(sampleContacts);
  const [messages, setMessages] = useState(sampleMessages);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selected = contacts.find((contact) => contact.id === selectedId);

  function reply(body: string) {
    if (!selected) return;
    const message: Message = {
      id: crypto.randomUUID(),
      contactId: selected.id,
      direction: "outbound",
      body,
      createdAt: new Date().toISOString(),
    };
    setMessages((current) => [...current, message]);
  }

  function changeStatus(status: ContactStatus) {
    setContacts((current) => current.map((contact) => (contact.id === selectedId ? { ...contact, status } : contact)));
  }

  return (
    <div className="grid h-full grid-rows-[auto_1fr] md:grid-cols-[18rem_1fr] md:grid-rows-1">
      <aside className="flex min-h-0 flex-col border-line max-md:max-h-64 max-md:border-b md:border-r">
        <header className="flex items-baseline justify-between px-5 py-4">
          <h1 className="font-display text-2xl font-bold tracking-tight">zapdesk</h1>
          <span className="font-mono text-xs text-muted">{contacts.length} conversas</span>
        </header>
        <ContactList contacts={contacts} selectedId={selectedId} onSelect={setSelectedId} />
      </aside>
      {selected ? (
        <Conversation
          key={selected.id}
          contact={selected}
          messages={messages.filter((message) => message.contactId === selected.id)}
          onReply={reply}
          onStatusChange={changeStatus}
          onSuggest={() => sampleSuggestion}
        />
      ) : (
        <p className="m-auto p-6 text-muted">Escolha uma conversa para ver o histórico.</p>
      )}
    </div>
  );
}
