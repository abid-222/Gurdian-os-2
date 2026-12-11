/* OWNER: Abir (2nd Lead - Frontend / UI / 3D)
   PURPOSE: Vite config + /api proxy that adds the API token
   VIVA: be ready to explain the input, the processing and the output of this file. */
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
const headers = { 'X-Guardian-Token': process.env.GUARDIAN_TOKEN || '' }   // start.sh exports the token; the browser never sees it
export default defineConfig({
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          charts: ['recharts']
        }
      }
    }
  },
  server: {
    port: 5173,
    host: 'localhost',
    proxy: {
      '/api': { target: 'http://127.0.0.1:8000', ws: true, headers },
      '/ws': { target: 'ws://127.0.0.1:8000', ws: true, headers }
    }
  }
})
