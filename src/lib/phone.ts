// DDD + número, com 55 ou 0 na frente opcionais. Celular tem um 9 a mais que fixo.
const brazilian = /^(?:55|0)?([1-9]{2}9?\d{8})$/;
const brazilianWithCountry = /^55[1-9]{2}9?\d{8}$/;
const foreign = /^[1-9]\d{7,14}$/;

/** Devolve o telefone no formato internacional (+5511987654321), ou null se não for um telefone. */
export function normalizePhone(input: string): string | null {
  const text = input.trim();
  if (!/^\+?[\d\s().-]+$/.test(text)) return null;

  const digits = text.replace(/\D/g, "");
  if (text.startsWith("+")) {
    const pattern = digits.startsWith("55") ? brazilianWithCountry : foreign;
    return pattern.test(digits) ? `+${digits}` : null;
  }

  const national = digits.match(brazilian)?.[1];
  return national ? `+55${national}` : null;
}
