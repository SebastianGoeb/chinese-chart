import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  testMatch: "**/*.e2e.ts",
  // Baselines live next to the tests, tracked with Git LFS (see .gitattributes).
  snapshotPathTemplate: "{testDir}/__screenshots__/{projectName}/{arg}{ext}",
  reporter: [["list"], ["html", { open: "never" }]],
  expect: {
    toHaveScreenshot: { animations: "disabled", maxDiffPixelRatio: 0.001 },
  },
  use: {
    baseURL: "http://localhost:4173",
    // The PWA service worker would cache between tests and hide changes.
    serviceWorkers: "block",
    deviceScaleFactor: 1,
    launchOptions: {
      // Reduce OS/GPU-dependent text rendering differences.
      args: [
        "--font-render-hinting=none",
        "--disable-lcd-text",
        "--disable-gpu",
        "--force-color-profile=srgb",
      ],
    },
  },
  // One screenshot set per device class; the project name is part of the path.
  projects: [
    { name: "desktop", use: { viewport: { width: 1280, height: 800 } } },
    {
      name: "tablet",
      use: { viewport: { width: 820, height: 1180 }, hasTouch: true },
    },
    {
      name: "mobile",
      use: {
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
  webServer: {
    command: "npm run build && npx vite preview --port 4173 --strictPort",
    url: "http://localhost:4173/chinese-chart/",
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
