import { formatInitials, formatTime } from "@/lib/format";
import type { Contact } from "@/schemas/contact";
import type { Message } from "@/schemas/message";
import { statusChip, statusLabel } from "./status";

type Props = {
  contacts: Contact[];
  lastMessages: Map<string, Message>;
  selectedId: string | null;
  onSelect: (id: string) => void;
};

export function ContactList({ contacts, lastMessages, selectedId, onSelect }: Props) {
  return (
    <ul className="flex flex-col overflow-y-auto">
      {contacts.map((contact) => {
        const last = lastMessages.get(contact.id);
        return (
          <li key={contact.id} style={{ viewTransitionName: `contact-${contact.id}` }}>
            <button
              type="button"
              aria-current={contact.id === selectedId}
              onClick={() => onSelect(contact.id)}
              className="flex w-full items-center gap-3 border-b border-line px-4 py-3 text-left transition-colors duration-200 ease-out hover:bg-selected/50 aria-[current=true]:bg-selected"
            >
              <span
                aria-hidden
                className="grid size-10 shrink-0 place-items-center rounded-full bg-line text-sm font-medium text-ink"
              >
                {formatInitials(contact.name)}
              </span>
              <span className="grid min-w-0 flex-1 grid-cols-[1fr_auto] items-center gap-x-2 gap-y-1">
                <span className="truncate font-medium">{contact.name}</span>
                <time dateTime={contact.lastMessageAt} className="justify-self-end font-mono text-xs text-muted">
                  {formatTime(contact.lastMessageAt)}
                </time>
                <span className="truncate text-sm text-muted">
                  {last?.direction === "outbound" && "Você: "}
                  {last?.body}
                </span>
                <span
                  className={`justify-self-end rounded-full px-2 py-0.5 text-xs whitespace-nowrap transition-colors duration-300 ${statusChip[contact.status]}`}
                >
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
