import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  // Next 16 would otherwise write an AGENTS.md into this public repository on every `next dev`.
  // Two settings write it, so both are off.
  agentRules: false,
  experimental: { agentUpgrade: false },
  images: {
    unoptimized: true,
  },
  // Exclude native binaries from build trace collection.
  // Prevents "Collecting build traces" crash on Linux build environments (Vercel)
  // where sharp/swc binaries differ from the local Windows build.
  outputFileTracingExcludes: {
    "*": [
      "node_modules/sharp/**",
      "node_modules/@swc/**",
      "node_modules/next/dist/compiled/**",
    ],
  },
};

export default nextConfig;
