import { CalendarDays, Clock, MessagesSquare, Phone, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { formatCount, formatDate, formatPhone } from "@/lib/format";
import type { Contact } from "@/schemas/contact";
import type { Message } from "@/schemas/message";

type Props = { contact: Contact; messages: Message[] };

export function ContactDetails({ contact, messages }: Props) {
  const received = messages.filter((message) => message.direction === "inbound").length;
  const waiting = messages.at(-1)?.direction === "inbound";

  return (
    <aside aria-label="Detalhes do contato" className="hidden w-60 shrink-0 border-l border-line bg-surface p-5 @2xl:block">
      <h3 className="mb-4 font-display font-semibold">Detalhes</h3>
      <dl className="flex flex-col gap-4 text-sm">
        <Detail icon={Phone} label="Telefone">
          <span className="font-mono">{formatPhone(contact.phone)}</span>
        </Detail>
        <Detail icon={CalendarDays} label="Cliente desde">
          <span className="font-mono">{formatDate(contact.createdAt)}</span>
        </Detail>
        <Detail icon={MessagesSquare} label="Mensagens">
          {formatCount(received, "recebida", "recebidas")}, {formatCount(messages.length - received, "enviada", "enviadas")}
        </Detail>
        <Detail icon={Clock} label="Situação">
          <span className={waiting ? "font-medium text-atendimento" : ""}>{waiting ? "Aguardando resposta" : "Respondida"}</span>
        </Detail>
      </dl>
    </aside>
  );
}

function Detail({ icon: Icon, label, children }: { icon: LucideIcon; label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="mb-0.5 flex items-center gap-1.5 text-xs text-muted">
        <Icon aria-hidden className="size-3.5" />
        {label}
      </dt>
      <dd className="pl-5">{children}</dd>
    </div>
  );
}
