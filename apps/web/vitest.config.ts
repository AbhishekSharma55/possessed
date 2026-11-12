// Vitest config for the web app: resolves the "@/" alias to src/ (same as tsconfig paths).
// Engine and store tests run in node. Component tests opt into jsdom with
// a `// @vitest-environment jsdom` comment at the top of the file.
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    css: { modules: { classNameStrategy: "non-scoped" } },
    setupFiles: ["./src/test-setup.ts"],
  },
});
