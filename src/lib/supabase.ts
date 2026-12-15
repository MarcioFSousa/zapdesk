import "server-only";
import { createClient } from "@supabase/supabase-js";
import { readEnv } from "./env";

/** Cliente com a chave secreta, que ignora as permissões do banco. Só pode existir no servidor. */
export function supabaseAdmin() {
  const env = readEnv();
  return createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SECRET_KEY, {
    auth: { persistSession: false },
    // Banco fora do ar vira erro em 5 s, em vez de deixar a tela esperando.
    db: { timeout: 5000 },
  });
}
