import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { offlinePublicPaths } from './src/pwa/publicPaths'

function hospitalServiceWorker(): Plugin {
  return {
    name: 'satya-service-worker',
    apply: 'build',
    generateBundle(_, bundle) {
      const selected = new Set<string>([
        '/index.html', '/offline.html', '/manifest.json', '/favicon.svg',
        '/icon-192.png', '/icon-512.png', '/icon-maskable-512.png', '/apple-touch-icon.png',
      ])
      const visit = (name: string) => {
        if (selected.has('/' + name)) return
        const file = bundle[name]
        if (!file) return
        selected.add('/' + name)
        if (file.type === 'chunk') {
          file.imports.forEach(visit)
          file.viteMetadata?.importedCss.forEach(visit)
          file.viteMetadata?.importedAssets.forEach(visit)
        }
      }
      const publicRoute = /\/(Home|MobileHome|About|Doctors|Services|Journey|Facilities|Gallery|Contact|PediatricCare|NewbornCare|PrivacyPolicy|TermsAndConditions|CancellationPolicy|RefundPolicy|Accessibility|Disclaimer)\.tsx$/
      for (const file of Object.values(bundle)) {
        if (file.type === 'chunk' && (file.isEntry || publicRoute.test(file.facadeModuleId?.replaceAll('\\', '/') ?? ''))) visit(file.fileName)
        if (file.type === 'asset' && /\.(css|woff2)$/.test(file.fileName)) visit(file.fileName)
      }
      const source = readFileSync(new URL('./src/pwa/worker.js', import.meta.url), 'utf8')
      const cacheList = JSON.stringify([...selected].sort())
      const publicPaths = JSON.stringify(offlinePublicPaths)
      const version = createHash('sha256').update(source).update(cacheList).update(publicPaths)
        .update(readFileSync(new URL('./public/manifest.json', import.meta.url)))
        .update(readFileSync(new URL('./public/offline.html', import.meta.url))).digest('hex').slice(0, 16)
      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: source.replace('__SATYA_CACHE__', 'satya-shell-' + version)
          .replace('/* SATYA_PRECACHE */ []', cacheList)
          .replace('/* SATYA_PUBLIC_PATHS */ []', publicPaths),
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    hospitalServiceWorker(),
  ],
  server: {
    port: 5173,
    host: true,
  },
})
