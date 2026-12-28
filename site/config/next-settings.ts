import { fileURLToPath } from 'node:url';
import type { NextConfig } from 'next';
import { parseBasePath } from './deployment.ts';

const root = fileURLToPath(new URL('../../', import.meta.url));

export default {
  output: 'export',
  trailingSlash: true,
  basePath: parseBasePath(process.env.NEXT_PUBLIC_BASE_PATH),
  poweredByHeader: false,
  agentRules: false,
  // Multiple language root layouts need an explicit global 404 document.
  experimental: {
    globalNotFound: true,
    // Next's own type check leaves out the route types of a running preview. The command line one reads both copies and fails.
    useTypeScriptCli: false,
  },
  images: { unoptimized: true },
  outputFileTracingRoot: root,
  turbopack: { root },
} satisfies NextConfig;
