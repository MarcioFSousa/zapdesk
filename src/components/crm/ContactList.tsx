import { formatTime } from "@/lib/format";
import type { Contact } from "@/schemas/contact";
import type { Message } from "@/schemas/message";
import { Avatar } from "./Avatar";
import { statusChip, statusLabel } from "./status";

type Props = {
  contacts: Contact[];
  lastMessages: Map<string, Message>;
  selectedId: string | null;
  /** Última mensagem de cliente que chegou em tempo real. */
  arrival: Message | null;
  onSelect: (id: string) => void;
};

export function ContactList({ contacts, lastMessages, selectedId, arrival, onSelect }: Props) {
  const selectedIndex = contacts.findIndex((contact) => contact.id === selectedId);

  return (
    <ul className="relative flex flex-col gap-0.5 overflow-y-auto px-2 pb-2">
      {/* Um destaque só, que desliza até a conversa aberta, como no status. As linhas têm a mesma altura (h-16) e 2px entre elas. */}
      {selectedIndex >= 0 && (
        <li
          aria-hidden
          className="contact-highlight pointer-events-none absolute inset-x-2 top-0 h-16 rounded-xl bg-surface shadow-raised transition-[transform,opacity] duration-250 ease-out starting:opacity-0"
          style={{ transform: `translateY(calc(${selectedIndex} * (100% + 2px)))`, viewTransitionName: "contact-highlight" }}
        />
      )}
      {contacts.map((contact, index) => {
        const last = lastMessages.get(contact.id);
        return (
          // Cada linha entra ao montar: na abertura, em cascata; depois, só o contato novo que chegar.
          <li
            key={contact.id}
            className="relative animate-pane-in"
            style={{ viewTransitionName: `contact-${contact.id}`, animationDelay: `${index * 40}ms` }}
          >
            {/* A key nova reinicia o brilho a cada mensagem. */}
            {arrival?.contactId === contact.id && (
              <span key={arrival.id} aria-hidden className="pointer-events-none absolute inset-0 z-10 animate-arrival rounded-xl bg-mint/25 opacity-0" />
            )}
            {/* Sem transição no hover: a lista é percorrida o dia todo e o destaque precisa acompanhar o mouse na hora. */}
            <button
              type="button"
              aria-current={contact.id === selectedId}
              onClick={() => onSelect(contact.id)}
              className="flex h-16 w-full items-center gap-3 rounded-xl px-3 text-left transition-transform duration-160 ease-out hover:bg-surface/60 active:scale-[0.98]"
            >
              <Avatar name={contact.name} />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-medium">{contact.name}</span>
                  <time dateTime={contact.lastMessageAt} className="font-mono text-[11px] text-muted">
                    {formatTime(contact.lastMessageAt)}
                  </time>
                </span>
                <span className="flex items-center justify-between gap-2">
                  <span className="truncate text-[13px] text-muted">
                    {last?.direction === "outbound" && "Você: "}
                    {last?.body}
                  </span>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-0.5 text-[11px] font-medium whitespace-nowrap transition-colors duration-200 ${statusChip[contact.status]}`}
                  >
                    <span aria-hidden className="size-1.5 rounded-full bg-current" />
                    {statusLabel[contact.status]}
                  </span>
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
