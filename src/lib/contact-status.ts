import type { ContactStatus } from "@/schemas/contact";

const allowedChanges: Record<ContactStatus, ContactStatus[]> = {
  novo: ["em_atendimento", "fechado"],
  em_atendimento: ["fechado"],
  fechado: ["em_atendimento"],
};

export function canChangeStatus(from: ContactStatus, to: ContactStatus): boolean {
  return allowedChanges[from].includes(to);
}
