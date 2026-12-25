import type { NextConfig } from "next";

export default {
  output: "export",
  trailingSlash: true,
  // `next dev` would otherwise write its own AGENTS.md next to CLAUDE.md.
  agentRules: false,
  experimental: { agentUpgrade: false },
} satisfies NextConfig;
