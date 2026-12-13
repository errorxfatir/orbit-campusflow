import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    host: '0.0.0.0',
    port: Number(process.env.PORT ?? 3000),
    // Set VITE_TUNNEL_HOST to serve the dev build through a tunnel.
    allowedHosts: process.env.VITE_TUNNEL_HOST ? [process.env.VITE_TUNNEL_HOST] : [],
    proxy: {
      // Same origin in development: cookies stay first-party and no CORS is needed.
      '/api': { target: 'http://127.0.0.1:5000', changeOrigin: false },
    },
  },
  preview: {
    host: '0.0.0.0',
    port: Number(process.env.PORT ?? 3000),
  },
})
