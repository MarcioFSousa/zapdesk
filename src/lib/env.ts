import "server-only";
import { z } from "zod";

const envSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  SUPABASE_SECRET_KEY: z.string().min(1),
  WEBHOOK_URL: z.url(),
  WEBHOOK_SECRET: z.string().min(16),
  // Opcional: sem ela o app funciona, e só a sugestão da IA avisa que falta a chave.
  GOOGLE_GENERATIVE_AI_API_KEY: z.string().optional(),
});

/** Lê o ambiente na hora do uso, e não no import: assim o build roda sem .env. */
export function readEnv() {
  const result = envSchema.safeParse(process.env);
  if (!result.success) {
    throw new Error(`Variáveis de ambiente inválidas. Compare o .env.local com o .env.example:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}
