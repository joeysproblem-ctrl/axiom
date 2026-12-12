import { existsSync } from "node:fs";
const pages = process.env.AXIOM_PAGES === "1";
const basePath = pages ? process.env.PAGES_BASE_PATH || "" : "";
export default {
  ...(pages ? { output: "export", trailingSlash: true, basePath } : {}),
  devIndicators: false,
  allowedDevOrigins: ["*.preview.chatgpt.site"],
  experimental: { cpus: 2 },
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
    NEXT_PUBLIC_HAS_SOURCE:
      !pages && existsSync("public/axiom-source.zip") ? "yes" : "no",
  },
};
