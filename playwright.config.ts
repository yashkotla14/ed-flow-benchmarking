import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  use: {
    baseURL: process.env.SITE || "http://localhost:4173",
    permissions: ["clipboard-read", "clipboard-write"],
  },
  webServer: process.env.SITE
    ? undefined
    : {
        command: "npm run preview",
        url: "http://localhost:4173",
        reuseExistingServer: true,
      },
});
