"use client";

import { Check, CheckCheck, Clock } from "lucide-react";
import { Fragment, useEffect, useRef, useState } from "react";
import { formatDate, formatDay, formatTime } from "@/lib/format";
import { isRead } from "@/lib/read-receipt";
import type { Message, MessageDirection } from "@/schemas/message";

type Props = {
  messages: Message[];
  ownDirection: MessageDirection;
  /** Até quando o outro lado leu. */
  readAt: string | null;
  tone: "phone" | "desk";
  pendingIds?: string[];
};

const styles = {
  phone: {
    own: "bg-bubble-sent text-ink shadow-sm",
    other: "bg-surface text-ink shadow-sm",
    day: "bg-surface/90 text-muted shadow-sm",
    read: "text-sky-600",
  },
  desk: {
    own: "bg-linear-to-b from-petrol-hi to-petrol text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.12)]",
    other: "bg-bubble text-ink",
    day: "bg-surface text-muted shadow-raised",
    read: "text-sky-300",
  },
};

export function MessageList({ messages, ownDirection, readAt, tone, pendingIds = [] }: Props) {
  // Só anima o que chegou depois da abertura: o histórico inicial aparece parado.
  const [initialIds] = useState(() => new Set(messages.map((message) => message.id)));
  const listRef = useRef<HTMLOListElement>(null);

  // Rola só a própria lista: scrollIntoView também rolaria a página inteira.
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages.length]);

  return (
    <ol ref={listRef} className="flex flex-1 animate-pane-in flex-col gap-1.5 overflow-y-auto p-4">
      {messages.map((message, index) => {
        const own = message.direction === ownDirection;
        const previous = index > 0 ? messages[index - 1] : undefined;
        const startsDay = !previous || formatDate(previous.createdAt) !== formatDate(message.createdAt);

        return (
          <Fragment key={message.id}>
            {startsDay && (
              <li className={`my-2 self-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${styles[tone].day}`}>
                <time dateTime={message.createdAt}>{formatDay(message.createdAt)}</time>
              </li>
            )}
            <li
              className={`flex max-w-[80%] flex-col gap-1 rounded-2xl px-3.5 py-2 ${
                own ? "origin-bottom-right self-end rounded-br-md" : "origin-bottom-left self-start rounded-bl-md"
              } ${own ? styles[tone].own : styles[tone].other} ${initialIds.has(message.id) ? "" : "animate-message-in"}`}
            >
              <p className="text-[15px] leading-snug wrap-anywhere whitespace-pre-wrap">{message.body}</p>
              <span className="flex items-center gap-1 self-end font-mono text-[11px]">
                <time dateTime={message.createdAt} className="opacity-70">{formatTime(message.createdAt)}</time>
                {own && (
                  <Receipt
                    pending={pendingIds.includes(message.id)}
                    read={isRead(message, readAt)}
                    tone={tone}
                    animation={initialIds.has(message.id) ? "" : "animate-pop"}
                  />
                )}
              </span>
            </li>
          </Fragment>
        );
      })}
    </ol>
  );
}

type ReceiptProps = { pending: boolean; read: boolean; tone: Props["tone"]; animation: string };

function Receipt({ pending, read, tone, animation }: ReceiptProps) {
  if (pending) return <Clock aria-label="Enviando" className="size-3 opacity-70" />;
  // O CRM sabe que a resposta foi salva, mas não se chegou ao aparelho: só o celular mostra "Entregue".
  if (!read && tone === "desk") return <Check aria-label="Enviada" className={`size-3.5 opacity-70 ${animation}`} />;
  return (
    <CheckCheck
      aria-label={read ? "Lida" : "Entregue"}
      className={`size-3.5 transition duration-300 ${animation} ${read ? styles[tone].read : "opacity-70"}`}
    />
  );
}
