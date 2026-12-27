import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { offlinePublicPaths } from './src/pwa/publicPaths'
import { getPageSeo, searchPages } from './src/lib/seo'

/**
 * Emits route-specific static HTML heads (`dist/<route>/index.html`) so search engines
 * and link preview bots see unique titles, descriptions, canonicals, and JSON-LD schema
 * immediately without waiting for client-side JavaScript. Keeps `public/sitemap.xml` and
 * `public/robots.txt` untouched.
 */
function publicSearchPages(): Plugin {
  const preview = process.env.VERCEL_ENV === 'preview'
  const escape = (value: string) =>
    value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

  return {
    name: 'satya-public-search-pages',
    apply: 'build',
    writeBundle({ dir }) {
      if (!dir) return
      const template = readFileSync(join(dir, 'index.html'), 'utf8')
      const writePage = (filename: string, path: string) => {
        const { title, canonical, tags, social, schema } = getPageSeo(path, preview)
        const head = [
          ...Object.entries(tags).map(([name, value]) => `<meta data-site-seo name="${name}" content="${escape(value)}">`),
          ...Object.entries(social).map(([name, value]) => `<meta data-site-seo property="${name}" content="${escape(value)}">`),
          canonical && `<link data-site-seo rel="canonical" href="${escape(canonical)}">`,
          schema && `<script data-site-seo type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>`,
        ]
          .filter(Boolean)
          .join('\n    ')
        const file = join(dir, filename)
        mkdirSync(dirname(file), { recursive: true })
        let html = template
          .replace(/<title>.*?<\/title>/, `<title>${escape(title)}</title>`)
          .replace('<!-- satya-seo -->', head)
        if (preview) html = html.replace('<html lang="en">', '<html lang="en" data-preview="true">')
        writeFileSync(file, html)
      }

      for (const path of Object.keys(searchPages)) {
        writePage(path === '/' ? 'index.html' : `${path.slice(1)}/index.html`, path)
      }
      writePage('app.html', '/__private__')
    },
  }
}

function hospitalServiceWorker(): Plugin {
  return {
    name: 'satya-service-worker',
    apply: 'build',
    generateBundle(_, bundle) {
      const selected = new Set<string>([
        '/index.html', '/offline.html', '/manifest.json', '/favicon.ico', '/favicon.svg',
        '/favicon-48x48.png', '/favicon-96x96.png',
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
    publicSearchPages(),
  ],
  server: {
    port: 5173,
    host: true,
  },
})
