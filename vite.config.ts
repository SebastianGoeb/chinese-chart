/// <reference types="vitest" />

import { defineConfig } from "vite";
import { configDefaults } from "vitest/config";
import { VitePWA } from "vite-plugin-pwa";
import solid from "@solidjs/vite-plugin";

export default defineConfig({
  base: "/chinese-chart/",
  server: {
    host: "0.0.0.0",
  },
  plugins: [
    solid(),
    VitePWA({
      registerType: "autoUpdate",
      // Icons are generated at build time from public/icon.svg, see
      // pwa-assets.config.ts.
      pwaAssets: { config: true },
      manifest: {
        id: "/chinese-chart/",
        name: "HSK Chart 中文",
        short_name: "HSK Chart",
        description:
          "Study Mandarin vocabulary: browse every HSK word, see which ones you know, and compare the HSK lists with word frequencies.",
        // The colours of the top bar, so the window frame blends in.
        theme_color: "#f7fee7",
        background_color: "#f7fee7",
        display: "standalone",
        start_url: "/chinese-chart/",
        scope: "/chinese-chart/",
      },
      workbox: {
        // The app shell and the HSK lists are saved on install, so the app
        // works offline right away. The big or on-demand files (Subtlex, the
        // font subsets) are saved the first time they are used instead.
        globPatterns: [
          "**/*.{js,css,html,svg,png,ico}",
          "new_hsk*.tsv",
          "old_hsk.tsv",
        ],
        runtimeCaching: [
          {
            urlPattern: ({ url }) =>
              url.pathname.includes("/word-frequencies/") ||
              url.pathname.endsWith(".woff2"),
            handler: "CacheFirst",
            options: {
              cacheName: "on-demand",
              cacheableResponse: { statuses: [200] },
            },
          },
        ],
      },
    }),
  ],
  test: {
    setupFiles: ["./vitest-setup.ts"],
    environment: "jsdom",
    globals: true,
    exclude: [...configDefaults.exclude, "e2e/**"],
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/**/*.test.{ts,tsx}", "src/**/*.d.ts", "src/test/**"],
      reporter: ["text", "html"],
      // Every line and branch of the app must run in a test.
      thresholds: {
        lines: 100,
        branches: 100,
        functions: 100,
        statements: 100,
      },
    },
  },
});
