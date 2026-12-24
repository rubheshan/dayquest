import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [react()],
  // Drawings stay as files: the CSS uses some of them many times.
  build: {
    assetsInlineLimit: 0,
    rolldownOptions: { input: ['index.html', 'rewards-demo.html'] },
  },
})
