import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Sem cache externo: as telas buscam os dados no navegador, e a API responde sempre na hora.
export default defineCloudflareConfig();
