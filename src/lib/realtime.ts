import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { contactRowSchema, type Contact } from "@/schemas/contact";
import { messageRowSchema, type Message } from "@/schemas/message";

const publicEnvSchema = z.object({ url: z.url(), key: z.string().min(1) });
let client: SupabaseClient | undefined;

/** Cliente do navegador, com a chave pública, que só lê. É um só por página, para abrir uma conexão só. */
function browserClient() {
  if (client) return client;
  // O Next troca estes dois nomes pelo valor no build, por isso precisam estar escritos por extenso.
  const env = publicEnvSchema.parse({ url: process.env.NEXT_PUBLIC_SUPABASE_URL, key: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY });
  client = createClient(env.url, env.key);
  return client;
}

type Options = {
  /** Sem o id, escuta todos os contatos. */
  contactId?: string;
  onConnect: () => void;
  onMessage: (message: Message) => void;
  onContact?: (contact: Contact) => void;
};

/** Escuta o banco em tempo real e devolve a função que encerra a escuta. */
export function listenToDatabase({ contactId, onConnect, onMessage, onContact }: Options): () => void {
  const supabase = browserClient();

  const channel = supabase
    .channel(crypto.randomUUID())
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages", filter: contactId && `contact_id=eq.${contactId}` }, (change) =>
      onMessage(messageRowSchema.parse(change.new)),
    )
    // O canal avisa que entrou até 2 s antes de o banco começar a enviar. Este é o aviso de que os eventos
    // estão chegando, e ele se repete a cada reconexão: é a hora de buscar o que ficou para trás.
    .on("system", {}, ({ extension, status }) => {
      if (extension === "postgres_changes" && status === "ok") onConnect();
    });

  if (onContact) {
    channel.on("postgres_changes", { event: "*", schema: "public", table: "contacts", filter: contactId && `id=eq.${contactId}` }, (change) => {
      if (change.eventType !== "DELETE") onContact(contactRowSchema.parse(change.new));
    });
  }

  channel.subscribe();
  return () => void supabase.removeChannel(channel);
}
