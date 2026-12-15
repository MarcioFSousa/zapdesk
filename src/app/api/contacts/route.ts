import { connection } from "next/server";
import { handleErrors } from "@/lib/http";
import { listContacts } from "@/services/contacts";

export async function GET() {
  // Sem isto, o build tentaria gerar a lista uma vez só e servir sempre a mesma.
  await connection();
  return handleErrors("listar contatos", async () => Response.json(await listContacts()));
}
