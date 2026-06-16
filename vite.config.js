import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Set base to repo name for GitHub Pages: e.g. '/CursiveEngligh/'
// For a custom domain or user/org page, set base: '/'
export default defineConfig({
  plugins: [react()],
  base: '/CursiveEngligh/',
})
