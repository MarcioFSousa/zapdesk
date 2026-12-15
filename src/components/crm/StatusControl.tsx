"use client";

import { canChangeStatus } from "@/lib/contact-status";
import { contactStatusSchema, type ContactStatus } from "@/schemas/contact";
import { statusDot, statusLabel } from "./status";

const options = contactStatusSchema.options;

type Props = { value: ContactStatus; onChange: (status: ContactStatus) => void };

export function StatusControl({ value, onChange }: Props) {
  return (
    <div role="radiogroup" aria-label="Status do contato" className="relative grid grid-cols-3 rounded-full bg-side p-0.5 ring-1 ring-line">
      {/* Um único indicador desliza até a opção clicada: o olho acompanha a mudança em vez de ver duas trocas de cor. */}
      <span
        aria-hidden
        className="absolute inset-y-0.5 left-0.5 w-[calc((100%-0.25rem)/3)] rounded-full bg-surface shadow-raised transition-transform duration-250 ease-out"
        style={{ transform: `translateX(${options.indexOf(value) * 100}%)` }}
      />
      {options.map((status) => (
        <button
          key={status}
          type="button"
          role="radio"
          aria-checked={status === value}
          disabled={status !== value && !canChangeStatus(value, status)}
          onClick={() => {
            if (status !== value) onChange(status);
          }}
          className={`press relative inline-flex h-8 items-center justify-center gap-1.5 rounded-full px-3 text-[13px] whitespace-nowrap ${
            status === value ? "font-medium text-ink" : "text-muted enabled:hover:text-ink disabled:cursor-not-allowed disabled:opacity-45"
          }`}
        >
          <span aria-hidden className={`size-1.5 rounded-full @max-md:hidden ${statusDot[status]}`} />
          {statusLabel[status]}
        </button>
      ))}
    </div>
  );
}
