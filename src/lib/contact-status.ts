import type { ContactStatus } from "@/schemas/contact";
import type { MessageDirection } from "@/schemas/message";

const allowedChanges: Record<ContactStatus, ContactStatus[]> = {
  novo: ["em_atendimento", "fechado"],
  em_atendimento: ["fechado"],
  fechado: ["em_atendimento"],
};

export function canChangeStatus(from: ContactStatus, to: ContactStatus): boolean {
  return allowedChanges[from].includes(to);
}

/** Mudança automática: a primeira resposta inicia o atendimento e a mensagem do cliente reabre a conversa fechada. */
export function statusAfterMessage(status: ContactStatus, direction: MessageDirection): ContactStatus {
  const firstReply = status === "novo" && direction === "outbound";
  const reopened = status === "fechado" && direction === "inbound";
  return firstReply || reopened ? "em_atendimento" : status;
}
