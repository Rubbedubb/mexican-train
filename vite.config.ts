import { defineConfig } from 'vite'

export default defineConfig(({ mode }) => ({
  base: mode === 'pages' ? '/mexican-train/' : './',
  build: { target: 'es2022' },
}))
