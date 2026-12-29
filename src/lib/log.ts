/** Só ids, status e motivo. Telefone, nome e texto do cliente não entram no log. */
type Fields = Record<string, string | boolean>;

/** Uma linha de JSON por evento, para dar para filtrar em produção pelo id. */
export function logEvent(event: string, fields: Fields) {
  console.info(JSON.stringify({ event, ...fields }));
}

/** Registra a falha e repassa só o motivo: o erro original do banco pode trazer a linha inteira, com os dados do cliente. */
export async function logFailure<T>(event: string, fields: Fields, action: () => Promise<T>): Promise<T> {
  try {
    return await action();
  } catch (error) {
    const reason = error instanceof Error ? error.message : "erro desconhecido";
    console.error(JSON.stringify({ event, ...fields, reason }));
    throw new Error(reason);
  }
}
