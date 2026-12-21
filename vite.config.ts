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
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Électron Mouvement', short_name: 'Électron Mouvement',
        description: "Atelier d'électronique universel et léger",
        theme_color: '#0B0F1A', background_color: '#0B0F1A', display: 'standalone',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
        ],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,svg,json,txt}'], globIgnores: ['modules/*.js', 'catalog/*.json', 'docs/*.js', 'assets/Pcb3D-*.js', 'assets/Enclosure-*.js', 'assets/stage-*.js', 'assets/GLTFExporter-*.js'],
        // MicroPython (pour l'émulation) et catalogue de puces (17 Ko) : téléchargés au premier usage, puis disponibles hors ligne
        runtimeCaching: [{ urlPattern: /\/assets\/(Pcb3D|Enclosure|stage|GLTFExporter)-[^/]+\.js$/, handler: 'CacheFirst', options: { cacheName: 'three' } }, { urlPattern: /\/docs\/[^/]+\.js$/, handler: 'CacheFirst', options: { cacheName: 'docs' } }, { urlPattern: /\.uf2$/, handler: 'CacheFirst' }, { urlPattern: /catalog\/(parts|extra)\.json$/, handler: 'CacheFirst' }] },
    })]),
  ],
  build: { target: 'es2020', chunkSizeWarningLimit: 300, rollupOptions: { output: { chunkFileNames: c => (c.moduleIds.at(-1) ?? '').includes('.md') ? 'docs/[name]-[hash].js' : 'assets/[name]-[hash].js' } } },
});
