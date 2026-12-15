import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  testMatch: "**/*.e2e.ts",
  // Baselines live next to the tests, tracked with Git LFS (see .gitattributes).
  snapshotPathTemplate: "{testDir}/__screenshots__/{testFilePath}/{arg}{ext}",
  reporter: [["list"], ["html", { open: "never" }]],
  expect: {
    toHaveScreenshot: { animations: "disabled", maxDiffPixelRatio: 0.001 },
  },
  use: {
    baseURL: "http://localhost:4173",
    // The PWA service worker would cache between tests and hide changes.
    serviceWorkers: "block",
    viewport: { width: 1280, height: 800 },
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
  webServer: {
    command: "npm run build && npx vite preview --port 4173 --strictPort",
    url: "http://localhost:4173/chinese-chart/",
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
