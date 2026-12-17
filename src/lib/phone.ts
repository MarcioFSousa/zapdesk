// Os 67 DDDs do Brasil. Uma regex como [1-9]{2} deixaria passar números que não existem, como 20 e 23.
const DDDS = new Set([
  ...[11, 12, 13, 14, 15, 16, 17, 18, 19],
  ...[21, 22, 24, 27, 28],
  ...[31, 32, 33, 34, 35, 37, 38],
  ...[41, 42, 43, 44, 45, 46, 47, 48, 49],
  ...[51, 53, 54, 55],
  ...[61, 62, 63, 64, 65, 66, 67, 68, 69],
  ...[71, 73, 74, 75, 77, 79],
  ...[81, 82, 83, 84, 85, 86, 87, 88, 89],
  ...[91, 92, 93, 94, 95, 96, 97, 98, 99],
]);

// Celular: DDD, 9 e mais 8 dígitos. O 55 ou o 0 na frente são opcionais.
const MOBILE = /^(?:55|0)?(\d{2})(9\d{8})$/;

/** Devolve o celular no formato internacional (+5511987654321), ou null se não for celular do Brasil. */
export function normalizePhone(input: string): string | null {
  const text = input.trim();
  if (!/^\+?[\d\s().-]+$/.test(text)) return null;

  const digits = text.replace(/\D/g, "");
  // Com + na frente, o código do país é obrigatório: "+11 9..." não é do Brasil.
  if (text.startsWith("+") && !digits.startsWith("55")) return null;

  const match = MOBILE.exec(digits);
  return match && DDDS.has(Number(match[1])) ? `+55${match[1]}${match[2]}` : null;
}

/** Formata enquanto a pessoa digita: (11) 98765-4321. Só dá forma; quem valida é o normalizePhone. */
export function maskPhone(input: string): string {
  const digits = input.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 2) return digits && `(${digits}`;
  const ddd = `(${digits.slice(0, 2)}) `;
  if (digits.length <= 7) return ddd + digits.slice(2);
  return `${ddd}${digits.slice(2, 7)}-${digits.slice(7)}`;
}
