"use client";

import { SendHorizontal } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

type Props = {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  placeholder: string;
  tone: "phone" | "desk";
  action?: ReactNode;
  note?: ReactNode;
  busy?: boolean;
};

const styles = {
  phone: { form: "bg-wallpaper", field: "bg-surface shadow-sm" },
  desk: { form: "border-t border-line bg-surface", field: "bg-side ring-1 ring-line" },
};

export function Composer({ value, onChange, onSend, placeholder, tone, action, note, busy = false }: Props) {
  const canSend = value.trim().length > 0 && !busy;
  const fieldRef = useRef<HTMLTextAreaElement>(null);

  // O campo fica travado enquanto a IA escreve; quando ela termina, o cursor volta para revisar o texto.
  useEffect(() => {
    if (!busy) fieldRef.current?.focus();
  }, [busy]);

  const sendButton =
    tone === "phone" ? (
      <button
        type="submit"
        aria-label="Enviar"
        disabled={!canSend}
        className="press grid size-10 shrink-0 place-items-center rounded-full bg-petrol text-white disabled:opacity-50"
      >
        <SendHorizontal aria-hidden className="size-5" />
      </button>
    ) : (
      <button
        type="submit"
        disabled={!canSend}
        className="press inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-petrol px-5 font-medium text-white disabled:opacity-40"
      >
        Enviar
        <SendHorizontal aria-hidden className="size-4" />
      </button>
    );

  return (
    <form
      className={`flex gap-2 p-3 ${action ? "flex-col" : "items-end"} ${styles[tone].form}`}
      onSubmit={(event) => {
        event.preventDefault();
        if (canSend) onSend();
      }}
    >
      {note}
      <textarea
        ref={fieldRef}
        disabled={busy}
        aria-label={placeholder}
        rows={1}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            if (canSend) onSend();
          }
        }}
        className={`field-sizing-content max-h-32 min-h-10 flex-1 resize-none rounded-[1.25rem] px-4 py-2.5 text-[15px] text-ink transition-opacity duration-200 placeholder:text-muted disabled:opacity-50 ${styles[tone].field}`}
      />
      {action ? (
        <div className="flex items-center justify-between gap-2">
          {action}
          {sendButton}
        </div>
      ) : (
        sendButton
      )}
    </form>
  );
}
