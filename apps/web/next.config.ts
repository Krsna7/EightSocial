import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Tell Next.js to compile these workspace packages (TypeScript → JS)
  // Without this, imports like `import { db } from '@eight/db'` would fail
  transpilePackages: ["@eight/db", "@eight/ai", "@eight/agent-runtime"],
};

export default nextConfig;
