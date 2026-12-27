import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The language is read from a cookie on every request, so pages are rendered per request.
  cacheComponents: false,
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
    // The Excel library only runs in the browser, so use its browser build everywhere.
    resolveAlias: { exceljs: "exceljs/dist/exceljs.min.js" },
  },
};

export default nextConfig;
