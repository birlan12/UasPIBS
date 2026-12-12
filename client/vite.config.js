import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true,          // 0.0.0.0 -> bisa diakses dari HP lewat IP laptop
    allowedHosts: true,  // izinkan domain tunnel (ngrok / cloudflared / dll.)
    proxy: {
      '/api': 'http://localhost:4000',
      '/socket.io': {
        target: 'http://localhost:4000',
        ws: true
      }
    }
  },
  preview: { host: true, port: 5173, allowedHosts: true }
})
