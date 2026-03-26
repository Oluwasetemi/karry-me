import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindCss from '@tailwindcss/vite'
import path from 'node:path'
import { tanstackRouter } from '@tanstack/router-plugin/vite'

// https://vite.dev/config/
export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'), // '@' now points to the 'src' directory
    },
  },
  plugins: [
    tanstackRouter({
      target: 'react',
      autoCodeSplitting: true,
    }),
    react(), tailwindCss()],
})
