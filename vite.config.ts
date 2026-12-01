import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

// base './' → el mismo build sirve para GitHub Pages (subcarpeta), Netlify
// y la app nativa de Capacitor (que carga los archivos desde el propio teléfono).
// La app usa HashRouter, así que no hacen falta redirects del servidor.
export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    // PWA: instalable desde el navegador (Android: "Instalar app" · iPhone: Compartir → "Agregar a inicio")
    // y usable sin conexión gracias al service worker que precachea todo el build.
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Marketing Lab',
        short_name: 'Marketing Lab',
        description: 'Aprendé marketing digital tomando decisiones sobre Ñamfri Burgers.',
        lang: 'es',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#08080a',
        theme_color: '#08080a',
        categories: ['education', 'business'],
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        navigateFallback: 'index.html',
      },
    }),
  ],
});
