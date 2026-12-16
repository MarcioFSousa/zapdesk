import { CalendarDays, Clock, MessagesSquare, Phone, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { formatCount, formatDate, formatPhone } from "@/lib/format";
import type { Contact } from "@/schemas/contact";
import type { Message } from "@/schemas/message";

type Props = { contact: Contact; messages: Message[]; loaded: boolean };

export function ContactDetails({ contact, messages, loaded }: Props) {
  const received = messages.filter((message) => message.direction === "inbound").length;
  const closed = contact.status === "fechado";
  const waiting = !closed && messages.at(-1)?.direction === "inbound";

  return (
    <aside aria-label="Detalhes do contato" className="hidden w-64 shrink-0 border-l border-line p-5 @2xl:block">
      <h3 className="mb-4 text-xs font-medium text-muted">Detalhes</h3>
      <dl className="flex animate-pane-in flex-col gap-4 text-sm">
        <Detail icon={Phone} label="Telefone">
          <span className="font-mono">{formatPhone(contact.phone)}</span>
        </Detail>
        <Detail icon={CalendarDays} label="Cliente desde">
          <span className="font-mono">{formatDate(contact.createdAt)}</span>
        </Detail>
        <Detail icon={MessagesSquare} label="Mensagens">
          {/* Antes do histórico só existe a última mensagem, e a conta sairia errada. */}
          {loaded ? `${formatCount(received, "recebida", "recebidas")}, ${formatCount(messages.length - received, "enviada", "enviadas")}` : "…"}
        </Detail>
        <Detail icon={Clock} label="Situação">
          <span className={waiting ? "font-medium text-atendimento" : ""}>{closed ? "Encerrada" : waiting ? "Aguardando resposta" : "Respondida"}</span>
        </Detail>
      </dl>
    </aside>
  );
}

function Detail({ icon: Icon, label, children }: { icon: LucideIcon; label: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-lg bg-side text-muted ring-1 ring-line">
        <Icon className="size-4" />
      </span>
      <div>
        <dt className="text-xs text-muted">{label}</dt>
        <dd>{children}</dd>
      </div>
    </div>
  );
}
