"use client";

import { CornerDownLeft, SendHorizontal } from "lucide-react";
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

export function Composer({ value, onChange, onSend, placeholder, tone, action, note, busy = false }: Props) {
  const canSend = value.trim().length > 0 && !busy;
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const wasBusy = useRef(false);

  // O campo fica travado enquanto a IA escreve; quando ela termina, o cursor volta para revisar o texto.
  // Só nessa hora: ao abrir a conversa, o CRM tiraria o cursor de quem digita no celular ao lado.
  useEffect(() => {
    if (wasBusy.current && !busy) fieldRef.current?.focus();
    wasBusy.current = busy;
  }, [busy]);

  // No celular a letra tem 16px: abaixo disso o iPhone dá zoom ao tocar no campo.
  const field = (
    <textarea
      ref={fieldRef}
      autoFocus={tone === "phone"}
      disabled={busy}
      aria-label={placeholder}
      rows={1}
      maxLength={4096}
      value={value}
      placeholder={placeholder}
      onChange={(event) => onChange(event.target.value)}
      onKeyDown={(event) => {
        if (event.key === "Enter" && !event.shiftKey) {
          event.preventDefault();
          if (canSend) onSend();
        }
      }}
      className={`field-sizing-content max-h-32 min-h-10 resize-none px-4 py-2.5 text-base text-ink transition-opacity duration-200 placeholder:text-muted disabled:opacity-50 md:text-[15px] ${
        tone === "phone" ? "flex-1 rounded-[1.25rem] bg-surface shadow-sm" : "bg-transparent focus-visible:outline-none"
      }`}
    />
  );

  return (
    <form
      className={tone === "phone" ? "flex items-end gap-2 bg-wallpaper p-3" : "flex flex-col gap-2 px-4 pb-4"}
      onSubmit={(event) => {
        event.preventDefault();
        if (canSend) onSend();
      }}
    >
      {tone === "phone" ? (
        <>
          {field}
          <button type="submit" aria-label="Enviar" disabled={!canSend} className="btn-primary size-10 shrink-0 px-0">
            <SendHorizontal aria-hidden className="size-5" />
          </button>
        </>
      ) : (
        <>
          {note}
          {/* Campo e ações num cartão só; o anel de foco fica no cartão inteiro, não só no texto. */}
          <div className="flex flex-col rounded-2xl bg-surface shadow-raised focus-within:shadow-[0_0_0_1px_var(--color-petrol),0_0_0_4px_rgb(11_92_78/0.12)]">
            {field}
            <div className="flex items-center justify-between gap-2 p-2">
              {action}
              <button type="submit" disabled={!canSend} className="btn-primary">
                Enviar
                <kbd aria-hidden className="grid h-5 place-items-center rounded bg-white/15 px-1">
                  <CornerDownLeft className="size-3" />
                </kbd>
              </button>
            </div>
          </div>
        </>
      )}
    </form>
  );
}
