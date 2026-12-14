import { formatPhone, formatTime } from "@/lib/format";
import type { Contact } from "@/schemas/contact";
import { statusLabel } from "./StatusControl";

type Props = {
  contacts: Contact[];
  selectedId: string | null;
  onSelect: (id: string) => void;
};

export function ContactList({ contacts, selectedId, onSelect }: Props) {
  return (
    <ul className="flex flex-col overflow-y-auto">
      {contacts.map((contact) => (
        <li key={contact.id}>
          <button
            type="button"
            aria-current={contact.id === selectedId}
            onClick={() => onSelect(contact.id)}
            className="grid w-full grid-cols-[1fr_auto] gap-x-3 gap-y-0.5 border-b border-line px-5 py-4 text-left transition-colors hover:bg-surface/60 aria-[current=true]:bg-surface"
          >
            <span className="font-medium">{contact.name}</span>
            <time dateTime={contact.lastMessageAt} className="justify-self-end font-mono text-xs text-muted">
              {formatTime(contact.lastMessageAt)}
            </time>
            <span className="font-mono text-xs text-muted">{formatPhone(contact.phone)}</span>
            <span className={`justify-self-end text-xs ${contact.status === "novo" ? "font-medium text-amber" : "text-muted"}`}>
              {statusLabel[contact.status]}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
