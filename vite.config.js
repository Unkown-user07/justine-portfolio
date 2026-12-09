import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // Relative asset paths so the build also works from a GitHub Pages subpath.
  base: './',
  plugins: [react(), tailwindcss()],
})
