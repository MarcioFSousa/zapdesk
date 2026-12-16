import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Sem isto, o next dev acrescenta blocos próprios no AGENTS.md.
  agentRules: false,
  experimental: { agentUpgrade: false },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
