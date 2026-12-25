import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'path'

export default defineConfig({
  base: '/',
  plugins: [
    tailwindcss(),
  ],
  server: {
    watch: {
      ignored: ['**/*.mp4'],
    },
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        chandigarh: resolve(__dirname, 'influencer-marketing-chandigarh/index.html'),
        delhi: resolve(__dirname, 'influencer-marketing-delhi/index.html'),
        mumbai: resolve(__dirname, 'influencer-marketing-mumbai/index.html'),
        bengaluru: resolve(__dirname, 'influencer-marketing-bengaluru/index.html'),
        ads: resolve(__dirname, 'meta-google-ads/index.html'),
      },
    },
  },
})
