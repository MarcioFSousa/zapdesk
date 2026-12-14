"use client";

import { Zap } from "lucide-react";
import { useState } from "react";
import { Composer } from "@/components/chat/Composer";
import { MessageList } from "@/components/chat/MessageList";
import { formatPhone } from "@/lib/format";
import type { Contact, ContactStatus } from "@/schemas/contact";
import type { Message } from "@/schemas/message";
import { AiButton } from "./AiButton";
import { Avatar } from "./Avatar";
import { ContactDetails } from "./ContactDetails";
import { StatusControl } from "./StatusControl";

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
  // Se o atendente mexe no texto, a resposta passa a ser dele e o aviso da IA some.
  const aiDraft = suggestion.status === "ready" && draft === suggestion.text;

  // A IA escreve no próprio campo: nada sai sem o atendente revisar e apertar Enviar.
  async function suggest() {
    setSuggestion({ status: "loading" });
    try {
      const text = await onSuggest();
      setDraft(text);
      setSuggestion({ status: "ready", text });
    } catch {
      setSuggestion({ status: "error" });
    }
  }

  return (
    // Sem animação de entrada: trocar de conversa é a ação mais repetida do atendente.
    <section className="@container flex min-h-0 flex-1 flex-col">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3">
        <div className="flex items-center gap-3">
          <Avatar name={contact.name} />
          <div>
            <h2 className="font-display leading-tight font-semibold">{contact.name}</h2>
            <p className="font-mono text-xs text-muted">{formatPhone(contact.phone)}</p>
          </div>
        </div>
        <StatusControl value={contact.status} onChange={onStatusChange} />
      </header>
      <div className="flex min-h-0 flex-1">
        <div className="flex min-w-0 flex-1 flex-col">
          <MessageList messages={messages} ownDirection="outbound" tone="desk" />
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
            busy={suggestion.status === "loading"}
            note={
              aiDraft && (
                <p className="flex animate-pane-in items-center gap-1.5 px-1 text-xs text-muted">
                  <Zap aria-hidden className="size-3.5 text-ai" />
                  Escrita pela IA. Revise antes de enviar.
                </p>
              )
            }
            action={
              <AiButton onClick={suggest} busy={suggestion.status === "loading"}>
                {suggestion.status === "loading" ? "Gerando…" : aiDraft ? "Gerar outra" : "Sugerir resposta"}
              </AiButton>
            }
          />
        </div>
        <ContactDetails contact={contact} messages={messages} />
      </div>
    </section>
  );
}
