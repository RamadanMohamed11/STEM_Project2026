import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'
import { validatePublicAuthEnvironment } from './scripts/validate-public-auth-env.ts'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig(({ mode }) => {
  validatePublicAuthEnvironment({
    ...loadEnv(mode, process.cwd(), 'VITE_'),
    ...Object.fromEntries(Object.entries(process.env).filter(([key]) => key.startsWith('VITE_'))),
  })
  return {
    plugins: [react(), tailwindcss()],
    // Let lazy route/viewer boundaries own the renderer chunks. The previous forced
    // groups pulled the full Three/Fiber dependency graph into Home's preload list.
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
  }
})
