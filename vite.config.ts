import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

// Notes de documentation : docs/ dans le dépôt publié, vault/ (un niveau au-dessus) dans le dépôt de travail.
const docs = resolve(existsSync('docs') ? 'docs' : '../vault');

export default defineConfig({
  base: './',
  resolve: { alias: { '@docs': docs } },
  server: { fs: { allow: ['..', docs] } },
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
      workbox: { globPatterns: ['**/*.{js,css,html,svg,json,txt}'], globIgnores: ['modules/*.js', 'catalog/*.json', 'docs/*.js'],
        // MicroPython (pour l'émulation) et catalogue de puces (17 Ko) : téléchargés au premier usage, puis disponibles hors ligne
        runtimeCaching: [{ urlPattern: /\/docs\/[^/]+\.js$/, handler: 'CacheFirst', options: { cacheName: 'docs' } }, { urlPattern: /\.uf2$/, handler: 'CacheFirst' }, { urlPattern: /catalog\/parts\.json$/, handler: 'CacheFirst' }] },
    })]),
  ],
  build: { target: 'es2020', chunkSizeWarningLimit: 300, rollupOptions: { output: { chunkFileNames: c => (c.moduleIds.at(-1) ?? '').includes('.md') ? 'docs/[name]-[hash].js' : 'assets/[name]-[hash].js' } } },
});
