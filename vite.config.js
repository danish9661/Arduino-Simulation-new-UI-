import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { fileURLToPath } from 'url'
import fs from 'fs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const emulatorPath = path.resolve(__dirname, '../openhw-studio-emulator-danish')
const hasLocalEmulator = fs.existsSync(emulatorPath)

export default defineConfig({
  plugins: [react()],
  server: {
    fs: {
      // Allow serving files from the emulator package which lives outside the frontend root
      allow: hasLocalEmulator ? [path.resolve(__dirname, '..')] : undefined,
    },
  },
  resolve: {
    alias: hasLocalEmulator ? {
      // Use the local emulator source instead of the git-pinned npm package.
      // This makes all component UI, ContextMenu, and logic changes immediately
      // visible to the frontend without needing to push to git or reinstall.
      '@openhw/emulator': emulatorPath,
    } : {},
  },
})
