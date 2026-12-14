import { resolve } from 'node:path'
import { defineConfig, externalizeDepsPlugin } from 'electron-vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const shared = { '@shared': resolve(__dirname, 'src/shared') }

// Tests de parcours (npm run parcours) : la base de test locale est autorisée en plus de Supabase.
const baseDeTest = {
  name: 'base-de-test',
  transformIndexHtml: (html: string) => (process.env.AV_TEST ? html.replace('connect-src ', 'connect-src http://127.0.0.1:54321 ws://127.0.0.1:54321 ') : html)
}

export default defineConfig({
  main: { resolve: { alias: shared }, plugins: [externalizeDepsPlugin()] },
  preload: { resolve: { alias: shared }, plugins: [externalizeDepsPlugin()] },
  renderer: {
    resolve: { alias: { ...shared, '@': resolve(__dirname, 'src/renderer/src') } },
    plugins: [react(), tailwindcss(), baseDeTest]
  }
})
