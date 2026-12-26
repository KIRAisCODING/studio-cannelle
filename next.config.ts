import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Stops `next dev` from writing an AGENTS.md file into the repo.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
