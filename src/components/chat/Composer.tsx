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

export function Composer({ value, onChange, onSend, placeholder, tone, action }: Props) {
  const canSend = value.trim().length > 0;

  return (
    <form
      className={`flex items-end gap-2 p-3 ${tone === "phone" ? "bg-forest-deep" : "border-t border-line bg-surface"}`}
      onSubmit={(event) => {
        event.preventDefault();
        if (canSend) onSend();
      }}
    >
      {action}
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
        className="field-sizing-content max-h-32 min-h-10 flex-1 resize-none rounded-2xl bg-surface px-4 py-2.5 text-[15px] text-ink placeholder:text-muted"
      />
      <button
        type="submit"
        disabled={!canSend}
        className="h-10 rounded-full bg-amber px-4 font-medium text-ink transition-opacity disabled:opacity-40"
      >
        Enviar
      </button>
    </form>
  );
}
