import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '..', 'GREETING_')

  return {
    plugins: [react()],
    define: {
      __GREETING_TITLE__: JSON.stringify(env.GREETING_TITLE || ''),
      __GREETING_MESSAGE__: JSON.stringify(env.GREETING_MESSAGE || ''),
      __GREETING_SIGNATURE__: JSON.stringify(env.GREETING_SIGNATURE || ''),
    },
    server: {
      port: 3000,
      host: true,
      proxy: {
        '/api': {
          target: 'http://127.0.0.1:5000',
          changeOrigin: true,
        },
      },
    },
    build: {
      outDir: 'dist',
      sourcemap: false
    }
  }
})
