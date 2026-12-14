"use client";

import { contactStatusSchema, type ContactStatus } from "@/schemas/contact";

export const statusLabel: Record<ContactStatus, string> = {
  novo: "Novo",
  em_atendimento: "Em atendimento",
  fechado: "Fechado",
};

type Props = { value: ContactStatus; onChange: (status: ContactStatus) => void };

export function StatusControl({ value, onChange }: Props) {
  return (
    <div role="radiogroup" aria-label="Status do contato" className="flex rounded-full bg-paper p-1 ring-1 ring-line">
      {contactStatusSchema.options.map((status) => (
        <button
          key={status}
          type="button"
          role="radio"
          aria-checked={status === value}
          onClick={() => onChange(status)}
          className={`rounded-full px-3 py-1.5 text-sm transition-colors duration-150 ${
            status === value ? "bg-forest text-surface" : "text-muted hover:text-ink"
          }`}
        >
          {statusLabel[status]}
        </button>
      ))}
    </div>
  );
}
