import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Backend endpoints during dev
      '/health': 'http://localhost:3000',
      '/api': 'http://localhost:3000',
      '/openapi.json': 'http://localhost:3000',
      '/api-docs': 'http://localhost:3000',
    },
  },
})
