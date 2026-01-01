import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Bind to IPv6 any-address (Windows typically allows IPv4-mapped too),
    // so both http://localhost:5173 and http://127.0.0.1:5173 work.
    host: "::",
    proxy: {
      '/api': 'http://localhost:8000',
      '/upload': 'http://localhost:8000',
      '/query': 'http://localhost:8000',
      '/literature-review': 'http://localhost:8000',
      '/topic-finder': 'http://localhost:8000',
      '/ai-writer': 'http://localhost:8000',
      '/plagiarism': 'http://localhost:8000',
      '/grammar-style': 'http://localhost:8000',
      '/citation': 'http://localhost:8000',
    },
  },
})
