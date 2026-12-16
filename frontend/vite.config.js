import { readFileSync } from "node:fs";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import siteMeta from "./build/siteMeta.js";

// `vite preview` serves the same security headers as Vercel, so they can be tested locally.
const vercelHeaders = () => {
  try {
    const config = JSON.parse(readFileSync(new URL("./vercel.json", import.meta.url), "utf8"));
    const all = (config.headers || []).find((h) => h.source === "/(.*)");
    return Object.fromEntries((all?.headers || []).map((h) => [h.key, h.value]));
  } catch {
    return {};
  }
};

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  return {
    plugins: [react(), tailwindcss(), siteMeta({ siteUrl: env.VITE_SITE_URL, apiUrl: env.VITE_API_URL })],
    preview: { headers: vercelHeaders() },
  };
});
