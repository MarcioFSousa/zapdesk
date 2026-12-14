"use client";

import type { ReactNode } from "react";

type Props = {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  placeholder: string;
  tone: "phone" | "desk";
  action?: ReactNode;
};

const styles = {
  phone: { form: "bg-wallpaper", field: "bg-surface shadow-sm" },
  desk: { form: "border-t border-line bg-surface", field: "bg-side ring-1 ring-line" },
};

export function Composer({ value, onChange, onSend, placeholder, tone, action }: Props) {
  const canSend = value.trim().length > 0;

  const sendButton =
    tone === "phone" ? (
      <button
        type="submit"
        aria-label="Enviar"
        disabled={!canSend}
        className="press grid size-10 shrink-0 place-items-center rounded-full bg-petrol text-white disabled:opacity-50"
      >
        <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="currentColor">
          <path d="M3.4 20.4 21 12 3.4 3.6v6.5L15.5 12 3.4 13.9z" />
        </svg>
      </button>
    ) : (
      <button
        type="submit"
        disabled={!canSend}
        className="press h-10 shrink-0 rounded-full bg-petrol px-5 font-medium text-white disabled:opacity-40"
      >
        Enviar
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
      <textarea
        autoFocus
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
        className={`field-sizing-content max-h-32 min-h-10 flex-1 resize-none rounded-[1.25rem] px-4 py-2.5 text-[15px] text-ink placeholder:text-muted ${styles[tone].field}`}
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
