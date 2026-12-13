import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The React app lives at http://localhost:5000/app/ (served by the Express backend)
export default defineConfig({
  base: "/app/",
  plugins: [react()],
  build: { outDir: "dist" }
});
