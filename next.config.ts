import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  turbopack: {
    resolveAlias: {
      "tree-sitter-bash": "curlconverter/dist/src/shell/webParser.js",
      fs: { browser: "./src/lib/curl/shims/node-fs.ts" },
      path: { browser: "./src/lib/curl/shims/node-path.ts" },
    },
  },
};

export default nextConfig;
