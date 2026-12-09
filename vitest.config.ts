import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") }, // use "." if you have no src folder
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.tsx"],
    exclude: ["**/node_modules/**", "e2e/**"],
  },
});