import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Base path matches the GitHub Pages project site: /<repo-name>/
export default defineConfig({
  base: '/lifeflow/',
  plugins: [react()],
  root: '.',
  resolve: {
    extensions: ['.ts', '.tsx', '.js', '.jsx', '.json'],
  },
})
