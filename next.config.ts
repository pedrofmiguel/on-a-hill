import type { NextConfig } from "next";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";

const projectRoot = dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  // Pin the workspace root to this project. Otherwise Turbopack walks up to
  // the home directory (which has its own package-lock.json) and tries to
  // watch the whole home tree, causing EMFILE "too many open files".
  turbopack: {
    root: projectRoot,
  },
  // The month the site was built, "YYYY-MM". The pre-built pages show its year
  // until the browser puts in its own (app/components/site/now.tsx).
  env: {
    BUILT_AT: new Date().toISOString().slice(0, 7),
  },
};

export default nextConfig;
