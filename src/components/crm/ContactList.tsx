import { formatPhone, formatTime } from "@/lib/format";
import type { Contact } from "@/schemas/contact";
import type { Message } from "@/schemas/message";
import { statusLabel } from "./StatusControl";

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
              className="grid w-full grid-cols-[1fr_auto] gap-x-3 gap-y-1 border-b border-line px-5 py-4 text-left transition-colors duration-200 ease-out hover:bg-surface/60 aria-[current=true]:bg-surface"
            >
              <span className="truncate font-medium">{contact.name}</span>
              <time dateTime={contact.lastMessageAt} className="justify-self-end font-mono text-xs text-muted">
                {formatTime(contact.lastMessageAt)}
              </time>
              <span className="col-span-2 truncate text-sm text-muted">
                {last?.direction === "outbound" && "Você: "}
                {last?.body}
              </span>
              <span className="font-mono text-xs text-muted">{formatPhone(contact.phone)}</span>
              <span
                className={`justify-self-end text-xs transition-colors duration-300 ${contact.status === "novo" ? "font-medium text-amber" : "text-muted"}`}
              >
                {statusLabel[contact.status]}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
