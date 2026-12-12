import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Content JSON lives in ../content, outside the client root.
  server: { fs: { allow: [".."] } },
  build: { outDir: "dist", emptyOutDir: true },
});
