"use client";

import { Zap } from "lucide-react";
import { useState } from "react";
import { Composer } from "@/components/chat/Composer";
import { MessageList } from "@/components/chat/MessageList";
import { ApiError } from "@/lib/api";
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
  /** Falso enquanto só a última mensagem, que veio com a lista, é conhecida. */
  loaded: boolean;
  onReply: (body: string) => Promise<void>;
  onStatusChange: (status: ContactStatus) => Promise<void>;
  onSuggest: () => Promise<string>;
};

type Suggestion = { status: "idle" } | { status: "loading" } | { status: "ready"; text: string };

export function Conversation({ contact, messages, loaded, onReply, onStatusChange, onSuggest }: Props) {
  const [draft, setDraft] = useState("");
  const [suggestion, setSuggestion] = useState<Suggestion>({ status: "idle" });
  const [error, setError] = useState<string | null>(null);
  // Se o atendente mexe no texto, a resposta passa a ser dele e o aviso da IA some.
  const aiDraft = suggestion.status === "ready" && draft === suggestion.text;

  // A IA escreve no próprio campo: nada sai sem o atendente revisar e apertar Enviar.
  async function suggest() {
    setSuggestion({ status: "loading" });
    setError(null);
    try {
      const text = await onSuggest();
      setDraft(text);
      setSuggestion({ status: "ready", text });
    } catch (error) {
      setSuggestion({ status: "idle" });
      // A API diz o motivo: falta a chave, passou do limite ou o modelo falhou.
      setError(error instanceof ApiError ? error.message : "Não foi possível gerar a sugestão. Tente de novo.");
    }
  }

  async function reply() {
    const body = draft.trim();
    setDraft("");
    setError(null);
    try {
      await onReply(body);
    } catch {
      // O texto volta para o campo, a menos que o atendente já esteja escrevendo outro.
      setDraft((current) => current || body);
      setError("Não foi possível enviar a resposta. Tente de novo.");
    }
  }

  async function changeStatus(status: ContactStatus) {
    setError(null);
    try {
      await onStatusChange(status);
    } catch {
      setError("Não foi possível mudar o status. Tente de novo.");
    }
  }

  return (
    // Ao trocar de conversa entra só o que mudou: nome, mensagens e detalhes. O campo de resposta fica parado.
    <section className="@container flex min-h-0 flex-1 flex-col">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3">
        <div className="flex animate-pane-in items-center gap-3">
          <Avatar name={contact.name} />
          <div>
            <h2 className="font-display leading-tight font-semibold">{contact.name}</h2>
            <p className="font-mono text-xs text-muted">{formatPhone(contact.phone)}</p>
          </div>
        </div>
        <StatusControl value={contact.status} onChange={changeStatus} />
      </header>
      <div className="flex min-h-0 flex-1">
        <div className="flex min-w-0 flex-1 flex-col">
          {loaded ? <MessageList messages={messages} ownDirection="outbound" readAt={contact.readByCustomerAt} tone="desk" /> : <div className="flex-1" />}
          {error && (
            <p role="alert" className="mx-4 mb-3 animate-pane-in text-sm text-danger">
              {error}
            </p>
          )}
          <Composer
            value={draft}
            onChange={setDraft}
            onSend={reply}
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
        <ContactDetails contact={contact} messages={messages} loaded={loaded} />
      </div>
    </section>
  );
}
