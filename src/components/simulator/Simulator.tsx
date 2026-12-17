"use client";

import { ArrowRight, BatteryFull, Phone, Repeat2, Signal, UserRound, Wifi, type LucideIcon } from "lucide-react";
import { useEffect, useEffectEvent, useState, type ComponentProps } from "react";
import { z } from "zod";
import { confirmRead, openConversation, sendToWebhook } from "@/app/simulador/actions";
import { Composer } from "@/components/chat/Composer";
import { MessageList } from "@/components/chat/MessageList";
import { Logo } from "@/components/Logo";
import { formatPhone } from "@/lib/format";
import { maskPhone } from "@/lib/phone";
import { mergeById } from "@/lib/merge";
import { lastUnreadId } from "@/lib/read-receipt";
import { listenToDatabase } from "@/lib/realtime";
import { useMarkAsRead } from "@/lib/use-mark-as-read";
import type { Contact } from "@/schemas/contact";
import type { Message } from "@/schemas/message";
import { webhookPayloadSchema } from "@/schemas/webhook";

// As mesmas regras do webhook: o erro aparece já na entrada, e não na primeira mensagem.
const customerSchema = webhookPayloadSchema.pick({ name: true, phone: true });
type Customer = z.infer<typeof customerSchema>;

export function Simulator() {
  const [customer, setCustomer] = useState<Customer | null>(null);

  return (
    <section
      aria-label="Simulador de WhatsApp"
      className="grid h-full place-items-center overflow-hidden bg-stage bg-[radial-gradient(55%_45%_at_50%_42%,rgb(255_255_255/0.7),transparent)] p-6"
    >
      <div className="relative h-[42rem] max-h-full w-full max-w-[21rem] rounded-[3rem] bg-bezel p-2.5 shadow-[inset_0_0_0_1.5px_rgb(255_255_255/0.12),0_0_0_1px_rgb(0_0_0/0.5),0_40px_80px_-30px_rgb(16_35_26/0.5)]">
        <span aria-hidden className="absolute top-28 -left-[3px] h-8 w-[3px] rounded-l-sm bg-bezel" />
        <span aria-hidden className="absolute top-40 -left-[3px] h-14 w-[3px] rounded-l-sm bg-bezel" />
        <span aria-hidden className="absolute top-36 -right-[3px] h-20 w-[3px] rounded-r-sm bg-bezel" />
        <span aria-hidden className="absolute top-5 left-1/2 z-20 h-6 w-24 -translate-x-1/2 rounded-full bg-bezel" />
        <div className="relative h-full overflow-hidden rounded-[2.4rem] bg-wallpaper">
          <StatusBar light={customer !== null} />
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

function StatusBar({ light }: { light: boolean }) {
  return (
    <div
      aria-hidden
      className={`absolute inset-x-0 top-0 z-10 flex h-11 items-center justify-between px-7 text-xs font-semibold ${light ? "text-white" : "text-ink"}`}
    >
      <span>9:41</span>
      <span className="flex items-center gap-1">
        <Signal className="size-3.5" />
        <Wifi className="size-3.5" />
        <BatteryFull className="size-4" />
      </span>
    </div>
  );
}

function Chat({ customer, onLeave }: { customer: Customer; onLeave: () => void }) {
  const [messages, setMessages] = useState<Message[]>([]);
  // Cliente novo só ganha contato no CRM depois da primeira mensagem.
  const [contactId, setContactId] = useState<string | null>(null);
  const [contact, setContact] = useState<Contact | null>(null);
  const [pendingIds, setPendingIds] = useState<string[]>([]);
  const [draft, setDraft] = useState("");
  const [failed, setFailed] = useState(false);

  const loadHistory = useEffectEvent(() => {
    openConversation(customer.phone)
      .then((conversation) => {
        if (!conversation) return;
        setContactId(conversation.contact.id);
        setContact(conversation.contact);
        // O histórico vem antes do que foi digitado enquanto ele carregava.
        setMessages((current) => mergeById(conversation.messages, current));
      })
      // Sem histórico dá para conversar do mesmo jeito. Se o servidor caiu, o envio avisa.
      .catch(() => {});
  });

  useEffect(() => {
    loadHistory();
  }, []);

  useEffect(() => {
    if (!contactId) return;
    return listenToDatabase({
      contactId,
      onConnect: () => loadHistory(),
      onMessage: (message) => setMessages((current) => mergeById(current, [message])),
      onContact: setContact,
    });
  }, [contactId]);

  useMarkAsRead(contact ? lastUnreadId(messages, "outbound", contact.readByCustomerAt) : undefined, async () => {
    if (contact) setContact(await confirmRead(contact.id));
  });

  async function send() {
    const message: Message = {
      id: crypto.randomUUID(),
      contactId: crypto.randomUUID(),
      direction: "inbound",
      body: draft.trim(),
      createdAt: new Date().toISOString(),
    };
    setMessages((current) => [...current, message]);
    setPendingIds((current) => [...current, message.id]);
    setDraft("");
    setFailed(false);

    // O catch cobre o navegador sem conexão, quando a função nem chega ao servidor.
    const saved = await sendToWebhook({ ...customer, messageId: message.id, body: message.body }).catch(() => null);
    setPendingIds((current) => current.filter((id) => id !== message.id));
    if (saved) return setContactId(saved.contactId);

    // Não entregou: o texto volta para o campo, a menos que o cliente já esteja escrevendo outro.
    setMessages((current) => current.filter(({ id }) => id !== message.id));
    setDraft((current) => current || message.body);
    setFailed(true);
  }

  return (
    <div className="flex h-full animate-pane-in flex-col bg-[radial-gradient(rgb(16_35_26/0.05)_1px,transparent_1px)] bg-size-[14px_14px]">
      <header className="flex items-center gap-3 bg-linear-to-b from-petrol-hi to-petrol px-4 pt-12 pb-3 text-white">
        <Logo className="size-9 rounded-full" />
        <div className="flex-1 leading-tight">
          <p className="font-medium">zapdesk</p>
          <p className="flex items-center gap-1 text-xs text-white/75">
            <span aria-hidden className="size-1.5 rounded-full bg-mint" />
            online
          </p>
        </div>
        <button
          type="button"
          onClick={onLeave}
          className="group press inline-flex h-7 items-center gap-1 rounded-full bg-white/10 px-2.5 text-xs text-white/90 hover:bg-white/15"
        >
          <Repeat2 aria-hidden className="size-3.5 transition-transform duration-260 ease-spring group-hover:rotate-180" />
          Trocar contato
        </button>
      </header>
      <p className="mx-auto mt-3 max-w-[85%] rounded-lg bg-notice px-3 py-1.5 text-center text-xs text-atendimento shadow-sm">
        Conversando como {customer.name}, <span className="font-mono whitespace-nowrap">{formatPhone(customer.phone)}</span>
      </p>
      {messages.length === 0 ? (
        <p className="m-auto max-w-56 text-center text-sm text-muted">Sua mensagem chega direto no CRM da loja.</p>
      ) : (
        <MessageList messages={messages} ownDirection="inbound" readAt={contact?.readByAgentAt ?? null} tone="phone" pendingIds={pendingIds} />
      )}
      {failed && (
        <p role="alert" className="animate-pane-in px-4 pb-1 text-center text-xs text-danger">
          Não foi possível enviar. Tente de novo.
        </p>
      )}
      <Composer value={draft} onChange={setDraft} onSend={send} placeholder="Mensagem" tone="phone" />
    </div>
  );
}

function IdentifyForm({ onSubmit }: { onSubmit: (customer: Customer) => void }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<{ name?: string[]; phone?: string[] }>({});

  return (
    <form
      className="flex h-full animate-pane-in flex-col bg-surface px-6 pt-16 pb-8"
      onSubmit={(event) => {
        event.preventDefault();
        const result = customerSchema.safeParse({ name, phone });
        if (result.success) onSubmit(result.data);
        else setErrors(z.flattenError(result.error).fieldErrors);
      }}
    >
      <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
        <Logo className="mb-2 size-16 rounded-2xl" />
        <h2 className="font-display text-2xl leading-tight font-semibold text-balance">Fale com a loja pelo WhatsApp</h2>
        <p className="text-sm text-balance text-muted">Seu nome e celular identificam a conversa no CRM.</p>
      </div>
      <div className="flex flex-col gap-3">
        <Field
          icon={UserRound}
          label="Nome"
          error={errors.name?.[0]}
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          autoComplete="name"
        />
        <Field
          icon={Phone}
          label="Celular com DDD"
          error={errors.phone?.[0]}
          required
          type="tel"
          inputMode="numeric"
          maxLength={15}
          value={phone}
          onChange={(event) => setPhone(maskPhone(event.target.value))}
          autoComplete="tel-national"
          placeholder="(11) 91234-5678"
          className="font-mono"
        />
        <button type="submit" className="group btn-primary mt-2 h-11 w-full">
          Começar conversa
          <ArrowRight aria-hidden className="size-4 transition-transform duration-260 ease-spring group-hover:translate-x-1" />
        </button>
      </div>
    </form>
  );
}

type FieldProps = { icon: LucideIcon; label: string; error?: string } & ComponentProps<"input">;

function Field({ icon: Icon, label, error, className = "", ...input }: FieldProps) {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-medium">
      {label}
      <span className="relative">
        <Icon aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" />
        <input
          {...input}
          aria-invalid={error !== undefined}
          className={`h-11 w-full rounded-xl bg-side pr-3 pl-10 text-base font-normal ring-1 ring-line transition-shadow duration-200 ease-out placeholder:text-muted aria-invalid:ring-danger md:text-[15px] ${className}`}
        />
      </span>
      {error && (
        <span role="alert" className="animate-pane-in text-xs font-normal text-danger">
          {error}
        </span>
      )}
    </label>
  );
}
