import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'

// Vite compiles the independent HTML home and its small browser module separately.
export default defineConfig({ plugins: [react()], base: '/', build: {
 rollupOptions: { input: { app: resolve('index.html'), home: resolve('home/index.html') } }
} })
