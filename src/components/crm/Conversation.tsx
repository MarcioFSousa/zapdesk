"use client";

import { useState } from "react";
import { Composer } from "@/components/chat/Composer";
import { MessageList } from "@/components/chat/MessageList";
import { formatPhone } from "@/lib/format";
import type { Contact, ContactStatus } from "@/schemas/contact";
import type { Message } from "@/schemas/message";
import { ContactDetails } from "./ContactDetails";
import { StatusControl } from "./StatusControl";
import { SuggestionCard } from "./SuggestionCard";

type Props = {
  contact: Contact;
  messages: Message[];
  onReply: (body: string) => void;
  onStatusChange: (status: ContactStatus) => void;
  onSuggest: () => Promise<string>;
};

type Suggestion = { status: "idle" } | { status: "loading" } | { status: "ready"; text: string } | { status: "error" };

export function Conversation({ contact, messages, onReply, onStatusChange, onSuggest }: Props) {
  const [draft, setDraft] = useState("");
  const [suggestion, setSuggestion] = useState<Suggestion>({ status: "idle" });

  async function suggest() {
    setSuggestion({ status: "loading" });
    try {
      setSuggestion({ status: "ready", text: await onSuggest() });
    } catch {
      setSuggestion({ status: "error" });
    }
  }

  return (
    <section className="@container flex min-h-0 flex-1 animate-pane-in flex-col">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface px-6 py-3.5">
        <div>
          <h2 className="font-display text-lg font-semibold">{contact.name}</h2>
          <p className="font-mono text-xs text-muted">{formatPhone(contact.phone)}</p>
        </div>
        <StatusControl value={contact.status} onChange={onStatusChange} />
      </header>
      <div className="flex min-h-0 flex-1">
        <div className="flex min-w-0 flex-1 flex-col">
          <MessageList messages={messages} ownDirection="outbound" tone="desk" />
          {suggestion.status === "ready" && (
            <SuggestionCard
              suggestion={suggestion.text}
              onUse={() => {
                setDraft(suggestion.text);
                setSuggestion({ status: "idle" });
              }}
              onDiscard={() => setSuggestion({ status: "idle" })}
            />
          )}
          {suggestion.status === "error" && (
            <p role="alert" className="mx-4 mb-3 text-sm text-danger">
              Não foi possível gerar a sugestão. Tente de novo.
            </p>
          )}
          <Composer
            value={draft}
            onChange={setDraft}
            onSend={() => {
              onReply(draft.trim());
              setDraft("");
            }}
            placeholder="Escreva a resposta"
            tone="desk"
            action={
              <button
                type="button"
                onClick={suggest}
                disabled={suggestion.status === "loading"}
                className="press h-10 w-44 shrink-0 rounded-full text-sm font-medium text-ink ring-1 ring-line hover:bg-side"
              >
                {suggestion.status === "loading" ? (
                  <span className="inline-flex items-center gap-1">
                    Gerando
                    {[0, 1, 2].map((dot) => (
                      <span
                        key={dot}
                        aria-hidden
                        className="size-1 animate-dot rounded-full bg-current opacity-30"
                        style={{ animationDelay: `${dot * 150}ms` }}
                      />
                    ))}
                  </span>
                ) : (
                  "✦ Sugerir resposta"
                )}
              </button>
            }
          />
        </div>
        <ContactDetails contact={contact} messages={messages} />
      </div>
    </section>
  );
}
