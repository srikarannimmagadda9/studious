import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // In dev, the React app (5173) forwards /api calls to the FastAPI server (8000).
  // In production both are served from one URL, so the frontend always calls "/api/...".
  server: {
    proxy: { '/api': 'http://localhost:8000' },
  },
})
