import { defineConfig } from "@playwright/test";
import config from "./playwright.config";

export default defineConfig({
  ...config,
  workers: 1,
  timeout: 90000,
  // WebKit's Windows port can delay a new page's first paint by several seconds.
  expect: { ...config.expect, timeout: 15000 },
  use: { ...config.use, actionTimeout: 18000, navigationTimeout: 20000 },
  projects: [
    { name: "firefox", use: { browserName: "firefox", viewport: { width: 1280, height: 800 } } },
    {
      name: "webkit",
      use: {
        browserName: "webkit",
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
});
