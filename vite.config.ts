import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import tailwindcss from '@tailwindcss/vite'
import { apiMock } from './mock/plugin.ts'

export default defineConfig({
  plugins: [vue(), vueDevTools(), tailwindcss(), apiMock()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 3000,
    strictPort: true,
    // API_MOCK=true(.env)면 mock/handlers.ts에 없는 API만 백엔드로 전달
    proxy: {
      '/api': { target: 'http://localhost:8080', changeOrigin: true },
    },
  },
})
