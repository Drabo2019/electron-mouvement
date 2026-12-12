import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  plugins: [
    react(),
    ...(process.env.NO_PWA ? [] : [VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg'],
      manifest: {
        name: 'Électron Mouvement', short_name: 'Électron Mouvement',
        description: "Atelier d'électronique universel et léger",
        theme_color: '#0B0F1A', background_color: '#0B0F1A', display: 'standalone',
        icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,svg,json}'], globIgnores: ['modules/*.js', 'docs/*.js'], runtimeCaching: [{ urlPattern: /\/docs\/[^/]+\.js$/, handler: 'CacheFirst', options: { cacheName: 'docs' } }] },
    })]),
  ],
  build: { target: 'es2020', chunkSizeWarningLimit: 300, rollupOptions: { output: { chunkFileNames: c => (c.moduleIds.at(-1) ?? '').includes('/docs/') ? 'docs/[name]-[hash].js' : 'assets/[name]-[hash].js' } } },
});
