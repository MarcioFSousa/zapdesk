"use client";

import { useState } from "react";
import { Composer } from "@/components/chat/Composer";
import { MessageList } from "@/components/chat/MessageList";
import { formatPhone } from "@/lib/format";
import type { Contact, ContactStatus } from "@/schemas/contact";
import type { Message } from "@/schemas/message";
import { StatusControl } from "./StatusControl";

type Props = {
  contact: Contact;
  messages: Message[];
  onReply: (body: string) => void;
  onStatusChange: (status: ContactStatus) => void;
  onSuggest: () => string;
};

export function Conversation({ contact, messages, onReply, onStatusChange, onSuggest }: Props) {
  const [draft, setDraft] = useState("");

  return (
    <section className="flex min-h-0 flex-1 flex-col">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-6 py-4">
        <div>
          <h2 className="font-display text-xl font-semibold">{contact.name}</h2>
          <p className="font-mono text-xs text-muted">{formatPhone(contact.phone)}</p>
        </div>
        <StatusControl value={contact.status} onChange={onStatusChange} />
      </header>
      <MessageList messages={messages} ownDirection="outbound" tone="desk" />
      <Composer
        value={draft}
        onChange={setDraft}
        onSend={() => {
          onReply(draft.trim());
          setDraft("");
        }}
        placeholder="Responder pelo WhatsApp"
        tone="desk"
        action={
          <button
            type="button"
            onClick={() => setDraft(onSuggest())}
            className="h-10 rounded-full px-4 text-sm font-medium text-forest ring-1 ring-forest/30 transition-colors hover:bg-forest hover:text-surface"
          >
            Sugerir resposta
          </button>
        }
      />
    </section>
  );
}
