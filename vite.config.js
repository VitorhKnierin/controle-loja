import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      // o SW atualiza sozinho em background
      registerType: 'autoUpdate',
      injectRegister: 'auto',

      // garante que esses arquivos da pasta /public vão para /dist e raiz do site
      includeAssets: [
        'favicon.ico',
        'apple-touch-icon.png',   // se não tiver esse arquivo, pode remover esta linha
        'msimports.png',
        'msimports-192.png',
        'msimports-512.png'
      ],

      manifest: {
        id: '/',                  // ajuda na instalação do PWA
        name: 'Controle de Loja',
        short_name: 'Loja',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: '#111111',
        theme_color: '#111111',
        icons: [
          { src: 'msimports-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'msimports-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }
        ]
      },

      // cache padrão para assets gerados pelo build
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webp}'],
        navigateFallback: '/index.html'
      },

      // se quiser testar SW em dev, mude para true
      devOptions: { enabled: false }
    })
  ]
})