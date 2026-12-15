import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./test",
  testMatch: "*.spec.js",
  workers: 1,
  timeout: 60000,
  use: {
    actionTimeout: 7000,
    baseURL: "http://127.0.0.1:4176/PINEROLO_AFFITTI/",
    locale: "it-IT",
    launchOptions: { executablePath: process.env.CHROMIUM || undefined },
  },
  webServer: {
    command: "node scripts/serve.js",
    url: "http://127.0.0.1:4176/PINEROLO_AFFITTI/",
  },
  projects: [
    { name: "PC", use: { viewport: { width: 1366, height: 900 } } },
    {
      name: "Android simulato",
      use: {
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
        deviceScaleFactor: 2,
      },
    },
  ],
});
