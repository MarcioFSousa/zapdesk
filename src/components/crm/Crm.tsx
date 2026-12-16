"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { Logo } from "@/components/Logo";
import { api } from "@/lib/api";
import { mergeById } from "@/lib/merge";
import { lastUnreadId } from "@/lib/read-receipt";
import { listenToDatabase } from "@/lib/realtime";
import { useMarkAsRead } from "@/lib/use-mark-as-read";
import { withViewTransition } from "@/lib/view-transition";
import type { Contact, ContactStatus } from "@/schemas/contact";
import type { Message } from "@/schemas/message";
import { ContactList } from "./ContactList";
import { Conversation } from "./Conversation";

export function Crm() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loadedIds, setLoadedIds] = useState<string[]>([]);
  const [arrival, setArrival] = useState<Message | null>(null);
  // Sobe a cada conexão com o tempo real e refaz as buscas abaixo, para recuperar o que chegou enquanto estava fora.
  const [connections, setConnections] = useState(0);
  const [offline, setOffline] = useState(false);

  // Datas ISO em UTC ordenam corretamente como texto.
  const sortedContacts = contacts.toSorted((a, b) => b.lastMessageAt.localeCompare(a.lastMessageAt));
  // As mensagens estão em ordem cronológica, então o Map termina com a última de cada contato.
  const lastMessages = new Map(messages.map((message) => [message.contactId, message]));
  const selected = contacts.find((contact) => contact.id === selectedId);
  const selectedMessages = messages.filter((message) => message.contactId === selectedId);

  // A mesma mensagem pode vir da busca, da resposta da API e do tempo real: juntar pelo id evita repetir.
  function addMessages(incoming: Message[]) {
    setMessages((current) => mergeById(current, incoming).toSorted((a, b) => a.createdAt.localeCompare(b.createdAt)));
  }

  const receiveMessage = useEffectEvent((message: Message) => {
    addMessages([message]);
    if (message.direction === "inbound") setArrival(message);
  });

  const receiveContact = useEffectEvent((contact: Contact) => {
    const update = () => {
      setContacts((current) => mergeById(current, [contact]));
      setSelectedId((current) => current ?? contact.id);
    };
    // Só anima se a ordem muda: status e leitura não mexem nela, e quem já está no topo não sai do lugar.
    const current = contacts.find(({ id }) => id === contact.id);
    if (current?.lastMessageAt === contact.lastMessageAt || sortedContacts.at(0)?.id === contact.id) update();
    else withViewTransition(update);
  });

  useEffect(
    () =>
      listenToDatabase({
        onConnect: () => setConnections((count) => count + 1),
        onMessage: (message) => receiveMessage(message),
        onContact: (contact) => receiveContact(contact),
      }),
    [],
  );

  useEffect(() => {
    api
      .contacts()
      .then((list) => {
        setContacts((current) => mergeById(current, list.contacts));
        addMessages(list.lastMessages);
        // Abre na conversa mais recente. Depois disso, só o atendente troca.
        setSelectedId((current) => current ?? list.contacts.at(0)?.id ?? null);
        setOffline(false);
      })
      .catch(() => setOffline(true));
  }, [connections]);

  useEffect(() => {
    if (!selectedId) return;
    api
      .messages(selectedId)
      .then((history) => {
        addMessages(history);
        setLoadedIds((current) => [...new Set([...current, selectedId])]);
      })
      .catch(() => setOffline(true));
  }, [selectedId, connections]);

  useMarkAsRead(selected && lastUnreadId(selectedMessages, "inbound", selected.readByAgentAt), async () => {
    if (!selectedId) return;
    const contact = await api.markAsRead(selectedId);
    setContacts((current) => mergeById(current, [contact]));
  });

  async function reply(contactId: string, body: string) {
    addMessages([await api.reply(contactId, body)]);
  }

  async function changeStatus(contactId: string, status: ContactStatus) {
    const contact = await api.changeStatus(contactId, status);
    setContacts((current) => mergeById(current, [contact]));
  }

  async function suggestReply(contactId: string) {
    return (await api.suggestReply(contactId)).text;
  }

  return (
    <section
      aria-label="CRM"
      className="grid h-full grid-cols-1 grid-rows-[auto_1fr] overflow-hidden bg-side md:grid-cols-[16rem_1fr] md:grid-rows-1 xl:grid-cols-[19rem_1fr]"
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
        {offline && (
          <p role="alert" className="mx-5 mb-2 animate-pane-in text-xs text-danger">
            Sem conexão com o servidor.{" "}
            <button type="button" onClick={() => setConnections((count) => count + 1)} className="font-medium underline">
              Tentar de novo
            </button>
          </p>
        )}
        <ContactList
          contacts={sortedContacts}
          lastMessages={lastMessages}
          selectedId={selectedId}
          arrival={arrival}
          onSelect={setSelectedId}
        />
      </aside>
      {/* A conversa fica num painel que flutua sobre a moldura da barra lateral. */}
      <div className="flex min-h-0 md:p-2 md:pl-0">
        <div className="flex min-h-0 flex-1 overflow-hidden bg-surface md:rounded-2xl md:shadow-panel">
          {selected ? (
            <Conversation
              key={selected.id}
              contact={selected}
              messages={selectedMessages}
              loaded={loadedIds.includes(selected.id)}
              onReply={(body) => reply(selected.id, body)}
              onStatusChange={(status) => changeStatus(selected.id, status)}
              onSuggest={() => suggestReply(selected.id)}
            />
          ) : (
            <p className="m-auto max-w-64 p-6 text-center text-muted">
              {connections > 0 && !offline && "Nenhuma conversa ainda. Mande uma mensagem pelo simulador."}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
