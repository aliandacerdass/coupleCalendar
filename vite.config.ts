import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

// GitHub Pages alt yolu: /coupleCalendar/ (Actions BASE_PATH ile verir)
const base = process.env.BASE_PATH ?? "/";

export default defineConfig({
  base,
  plugins: [
    react(),
    VitePWA({
      strategies: "injectManifest",
      srcDir: "src",
      filename: "sw.ts",
      injectRegister: false,
      registerType: "autoUpdate",
      manifest: {
        name: "Bizim Takvim",
        short_name: "Bizim Takvim",
        description: "Andaç ile Nisa'nın ortak takvimi ve günlüğü",
        lang: "tr",
        start_url: ".",
        scope: ".",
        display: "standalone",
        background_color: "#FDFCF9",
        theme_color: "#FDFCF9",
        icons: [
          { src: "icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icons/icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      injectManifest: {
        globPatterns: ["**/*.{js,css,html,svg,png,woff2}"],
        // Türkçe için latin + latin-ext yeter; diğer alfabe dosyaları önbelleğe alınmaz
        globIgnores: ["**/*cyrillic*", "**/*vietnamese*", "**/*greek*"],
      },
    }),
  ],
});
