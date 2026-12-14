"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { formatDate, formatDay, formatTime } from "@/lib/format";
import type { Message, MessageDirection } from "@/schemas/message";

type Props = {
  messages: Message[];
  ownDirection: MessageDirection;
  tone: "phone" | "desk";
};

const styles = {
  phone: { own: "bg-bubble-sent text-ink", other: "bg-surface text-ink shadow-sm", day: "bg-surface/90 text-muted shadow-sm" },
  desk: { own: "bg-petrol text-white", other: "bg-bubble text-ink", day: "bg-side text-muted" },
};

export function MessageList({ messages, ownDirection, tone }: Props) {
  // Só anima o que chegou depois da abertura: o histórico inicial aparece parado.
  const [initialIds] = useState(() => new Set(messages.map((message) => message.id)));
  const listRef = useRef<HTMLOListElement>(null);

  // Rola só a própria lista: scrollIntoView também rolaria a página inteira.
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages.length]);

  return (
    <ol ref={listRef} className="flex flex-1 flex-col gap-1.5 overflow-y-auto p-4">
      {messages.map((message, index) => {
        const own = message.direction === ownDirection;
        const previous = index > 0 ? messages[index - 1] : undefined;
        const startsDay = !previous || formatDate(previous.createdAt) !== formatDate(message.createdAt);

        return (
          <Fragment key={message.id}>
            {startsDay && (
              <li className={`my-2 self-center rounded-lg px-2.5 py-1 text-xs ${styles[tone].day}`}>
                <time dateTime={message.createdAt}>{formatDay(message.createdAt)}</time>
              </li>
            )}
            <li
              className={`flex max-w-[80%] flex-col gap-1 rounded-2xl px-3.5 py-2 ${
                own ? "origin-bottom-right self-end rounded-br-md" : "origin-bottom-left self-start rounded-bl-md"
              } ${own ? styles[tone].own : styles[tone].other} ${initialIds.has(message.id) ? "" : "animate-message-in"}`}
            >
              <p className="text-[15px] leading-snug whitespace-pre-wrap">{message.body}</p>
              <time dateTime={message.createdAt} className="self-end font-mono text-[11px] opacity-70">
                {formatTime(message.createdAt)}
              </time>
            </li>
          </Fragment>
        );
      })}
    </ol>
  );
}
