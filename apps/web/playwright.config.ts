// One Playwright smoke test (tech.md): the title loads, Scene 1 loads, possessing Maya works.
// It runs against the production build (`vite preview`), so it also proves the build works.
import { defineConfig, devices } from "@playwright/test";

const PORT = 4173;
const isCI = process.env["CI"] !== undefined;

export default defineConfig({
  testDir: "./e2e",
  timeout: 90_000,
  expect: { timeout: 20_000 },
  retries: isCI ? 1 : 0,
  reporter: isCI ? "github" : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    viewport: { width: 1280, height: 720 },
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        // Locally, reuse the installed Chrome; CI installs Playwright's Chromium.
        ...(isCI ? {} : { channel: "chrome" }),
        // The 3D canvas needs WebGL; software rendering is enough for a smoke test.
        launchOptions: { args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] },
      },
    },
  ],
  webServer: {
    command: `pnpm build && pnpm preview --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !isCI,
    timeout: 180_000,
  },
});
