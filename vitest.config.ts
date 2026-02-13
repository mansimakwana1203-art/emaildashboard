import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import type { UserConfig as VitestUserConfigInterface } from 'vitest/config';

const vitestConfig: VitestUserConfigInterface = {
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
  },
};

export default defineConfig({
  plugins: [react()],
  server: {
  port: 8080,
  host: true, // This allows other devices on your Wi-Fi to see the site
  strictPort: true,
},
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  ...vitestConfig,
});