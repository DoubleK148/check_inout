import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    hmr: {
      port: 24678,
      host: 'localhost',
    },
    watch: {
      usePolling: true,
    },
    host: true,
  },
})
