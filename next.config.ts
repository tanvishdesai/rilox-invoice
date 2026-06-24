import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pin the workspace root to this project so Next does not pick up a stray
  // lockfile in a parent directory.
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
