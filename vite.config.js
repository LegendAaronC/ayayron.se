import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        'main-se': 'index.html',
        'main-en': 'index_en.html',
      }
    },
  },
  server: {
    host: true,
    allowedHosts: ['localhost', 'test.ayayron.se'],
  }
})
