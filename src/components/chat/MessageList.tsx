"use client";

import { useEffect, useRef, useState } from "react";
import { formatTime } from "@/lib/format";
import type { Message, MessageDirection } from "@/schemas/message";

type Props = {
  messages: Message[];
  ownDirection: MessageDirection;
  tone: "phone" | "desk";
};

const bubble = {
  phone: { own: "bg-sage text-ink", other: "bg-surface text-ink" },
  desk: { own: "bg-forest text-surface", other: "bg-surface text-ink ring-1 ring-line" },
};

export function MessageList({ messages, ownDirection, tone }: Props) {
  // Só anima o que chegou depois da abertura: o histórico inicial aparece parado.
  const [initialIds] = useState(() => new Set(messages.map((message) => message.id)));
  const endRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length]);

  return (
    <ol className="flex flex-1 flex-col gap-2 overflow-y-auto p-4">
      {messages.map((message) => {
        const own = message.direction === ownDirection;
        return (
          <li
            key={message.id}
            className={`flex max-w-[80%] flex-col gap-1 rounded-2xl px-3.5 py-2 ${own ? "origin-bottom-right self-end" : "origin-bottom-left self-start"} ${own ? bubble[tone].own : bubble[tone].other} ${initialIds.has(message.id) ? "" : "animate-message-in"}`}
          >
            <p className="text-[15px] leading-snug whitespace-pre-wrap">{message.body}</p>
            <time dateTime={message.createdAt} className="self-end font-mono text-[11px] opacity-60">
              {formatTime(message.createdAt)}
            </time>
          </li>
        );
      })}
      <li ref={endRef} aria-hidden />
    </ol>
  );
}
