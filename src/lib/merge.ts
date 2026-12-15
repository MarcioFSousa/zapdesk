/** Junta as listas pelo id. O item repetido fica com a versão que chegou por último. */
export function mergeById<Item extends { id: string }>(current: Item[], incoming: Item[]): Item[] {
  return [...new Map([...current, ...incoming].map((item) => [item.id, item])).values()];
}
