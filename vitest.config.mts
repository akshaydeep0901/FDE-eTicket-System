import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": resolve(import.meta.dirname, "./src"),
    },
  },
  test: {
    environment: "jsdom",
    environmentOptions: {
      jsdom: {
        url: "http://localhost:4000",
      },
    },
    globals: true,
    setupFiles: ["./src/tests/setup.ts"],
    include: ["src/tests/**/*.test.{ts,tsx}"],
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "lcov"],
      include: [
        "src/features/cart/**/*.ts",
        "src/features/checkout/**/*.{ts,tsx}",
        "src/features/ticket-picker/**/*.{ts,tsx}",
        "src/features/auth/**/*.{ts,tsx}",
        "src/features/orders/**/*.{ts,tsx}",
        "src/services/http/**/*.ts",
      ],
      exclude: ["**/*.d.ts", "src/tests/**"],
    },
  },
});
