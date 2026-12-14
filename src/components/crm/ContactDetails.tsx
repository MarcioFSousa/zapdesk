import { formatCount, formatDate, formatPhone } from "@/lib/format";
import type { Contact } from "@/schemas/contact";
import type { Message } from "@/schemas/message";

type Props = { contact: Contact; messages: Message[] };

export function ContactDetails({ contact, messages }: Props) {
  const received = messages.filter((message) => message.direction === "inbound").length;
  const waiting = messages.at(-1)?.direction === "inbound";

  return (
    <aside aria-label="Detalhes do contato" className="hidden w-56 shrink-0 border-l border-line bg-surface p-5 @2xl:block">
      <h3 className="mb-4 font-display font-semibold">Detalhes</h3>
      <dl className="flex flex-col gap-4 text-sm">
        <div>
          <dt className="text-xs text-muted">Telefone</dt>
          <dd className="font-mono">{formatPhone(contact.phone)}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Cliente desde</dt>
          <dd className="font-mono">{formatDate(contact.createdAt)}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Mensagens</dt>
          <dd>
            {formatCount(received, "recebida", "recebidas")}, {formatCount(messages.length - received, "enviada", "enviadas")}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Situação</dt>
          <dd className={waiting ? "font-medium text-atendimento" : ""}>{waiting ? "Aguardando resposta" : "Respondida"}</dd>
        </div>
      </dl>
    </aside>
  );
}
