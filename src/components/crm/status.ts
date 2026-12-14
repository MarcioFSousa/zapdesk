import type { ContactStatus } from "@/schemas/contact";

export const statusLabel: Record<ContactStatus, string> = {
  novo: "Novo",
  em_atendimento: "Em atendimento",
  fechado: "Fechado",
};

export const statusChip: Record<ContactStatus, string> = {
  novo: "bg-novo-bg text-novo",
  em_atendimento: "bg-atendimento-bg text-atendimento",
  fechado: "bg-fechado-bg text-fechado",
};

export const statusDot: Record<ContactStatus, string> = {
  novo: "bg-novo",
  em_atendimento: "bg-atendimento",
  fechado: "bg-fechado",
};
