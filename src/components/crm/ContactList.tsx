import { formatTime } from "@/lib/format";
import type { Contact } from "@/schemas/contact";
import type { Message } from "@/schemas/message";
import { Avatar } from "./Avatar";
import { statusChip, statusLabel } from "./status";

type Props = {
  contacts: Contact[];
  lastMessages: Map<string, Message>;
  selectedId: string | null;
  onSelect: (id: string) => void;
};

export function ContactList({ contacts, lastMessages, selectedId, onSelect }: Props) {
  return (
    <ul className="flex flex-col gap-0.5 overflow-y-auto px-2 pb-2">
      {contacts.map((contact, index) => {
        const last = lastMessages.get(contact.id);
        return (
          // Cada linha entra ao montar: na abertura, em cascata; depois, só o contato novo que chegar.
          <li
            key={contact.id}
            className="animate-pane-in"
            style={{ viewTransitionName: `contact-${contact.id}`, animationDelay: `${index * 40}ms` }}
          >
            {/* Sem transição no hover: a lista é percorrida o dia todo e o destaque precisa acompanhar o mouse na hora. */}
            <button
              type="button"
              aria-current={contact.id === selectedId}
              onClick={() => onSelect(contact.id)}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-surface/60 aria-[current=true]:bg-surface aria-[current=true]:shadow-raised"
            >
              <Avatar name={contact.name} />
              <span className="grid min-w-0 flex-1 grid-cols-[1fr_auto] items-center gap-x-2 gap-y-0.5">
                <span className="truncate text-sm font-medium">{contact.name}</span>
                <time dateTime={contact.lastMessageAt} className="justify-self-end font-mono text-[11px] text-muted">
                  {formatTime(contact.lastMessageAt)}
                </time>
                <span className="truncate text-[13px] text-muted">
                  {last?.direction === "outbound" && "Você: "}
                  {last?.body}
                </span>
                <span
                  className={`inline-flex items-center gap-1 justify-self-end rounded-full px-1.5 py-0.5 text-[11px] font-medium whitespace-nowrap transition-colors duration-200 ${statusChip[contact.status]}`}
                >
                  <span aria-hidden className="size-1.5 rounded-full bg-current" />
                  {statusLabel[contact.status]}
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
