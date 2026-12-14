const BRAZILIAN_PHONE = /^\+55(\d{2})(\d{4,5})(\d{4})$/;

export function formatPhone(e164: string): string {
  const match = BRAZILIAN_PHONE.exec(e164);
  return match ? `+55 ${match[1]} ${match[2]}-${match[3]}` : e164;
}

// Fuso fixo: servidor e navegador precisam renderizar a mesma hora, senão a hidratação do React diverge.
const timeFormatter = new Intl.DateTimeFormat("pt-BR", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "America/Sao_Paulo",
});

export function formatTime(iso: string): string {
  return timeFormatter.format(new Date(iso));
}
