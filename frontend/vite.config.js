
import { defineConfig, loadEnv } from 'vite'
import process from 'process'
import react from '@vitejs/plugin-react'

export default ({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  const backendUrl = env.VITE_API_URL || 'http://127.0.0.1:8000'

  return defineConfig({
    plugins: [react()],
    server: {
      proxy: {
        '/api': {
          target: backendUrl,
          changeOrigin: true,
          secure: false,
        },
        '/broadcasting/auth': {
          target: backendUrl,
          changeOrigin: true,
          secure: false,
        },
        '/app': {
          target: 'http://127.0.0.1:8080',
          ws: true,
          changeOrigin: true,
          secure: false,
        },
      },
    },
  })
}