import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  use: { channel: "chrome", baseURL: "http://localhost:4173", viewport: { width: 1440, height: 900 } },
  webServer: { command: "pnpm preview", url: "http://localhost:4173", reuseExistingServer: true },
});
