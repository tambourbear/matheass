import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  base: '/matheass/',
  plugins: [
    VitePWA({
      // Registration and updates are handled in src/updates.ts.
      injectRegister: null,
      registerType: 'prompt',
      workbox: { globPatterns: ['**/*.{html,js,css,png}'] },
      manifest: {
        name: 'Mathe-Tiere',
        short_name: 'Mathe-Tiere',
        lang: 'de',
        display: 'standalone',
        background_color: '#eaf6ff',
        theme_color: '#eaf6ff',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
    }),
  ],
  test: { include: ['tests/unit/**/*.test.ts'] },
})
