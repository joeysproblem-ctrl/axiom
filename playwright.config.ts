import { defineConfig } from "@playwright/test";
import { existsSync } from "node:fs";
export default defineConfig({
  testMatch: "**/*.spec.ts",
  timeout: 65000,
  workers: 1,
  use: {
    baseURL: process.env.BASE_URL || "http://localhost:3000",
    launchOptions: {
      executablePath: existsSync("/usr/bin/chromium")
        ? "/usr/bin/chromium"
        : undefined,
    },
  },
});
