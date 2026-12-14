"use client";

import { contactStatusSchema, type ContactStatus } from "@/schemas/contact";

export const statusLabel: Record<ContactStatus, string> = {
  novo: "Novo",
  em_atendimento: "Em atendimento",
  fechado: "Fechado",
};

const options = contactStatusSchema.options;

type Props = { value: ContactStatus; onChange: (status: ContactStatus) => void };

export function StatusControl({ value, onChange }: Props) {
  return (
    <div
      role="radiogroup"
      aria-label="Status do contato"
      className="relative grid grid-cols-3 rounded-full bg-paper p-1 ring-1 ring-line"
    >
      {/* Um único indicador desliza até a opção clicada: o olho acompanha a mudança em vez de ver duas trocas de cor. */}
      <span
        aria-hidden
        className="absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/3)] rounded-full bg-forest shadow-sm transition-transform duration-300 ease-out"
        style={{ transform: `translateX(${options.indexOf(value) * 100}%)` }}
      />
      {options.map((status) => (
        <button
          key={status}
          type="button"
          role="radio"
          aria-checked={status === value}
          onClick={() => onChange(status)}
          className={`press relative rounded-full px-3 py-1.5 text-sm whitespace-nowrap duration-300 ${
            status === value ? "text-surface" : "text-muted hover:text-ink"
          }`}
        >
          {statusLabel[status]}
        </button>
      ))}
    </div>
  );
}
