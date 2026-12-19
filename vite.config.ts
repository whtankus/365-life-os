import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // GitHub Pages serves from a repository subpath; Capacitor serves bundled
  // assets from its local WebView origin and therefore needs relative paths.
  base: process.env.CAPACITOR_BUILD === '1' ? './' : '/365-life-os/',
  plugins: [react(), tailwindcss()],
})
