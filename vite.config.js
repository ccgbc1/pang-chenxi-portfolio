import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const mediaRoot = new URL('./public/media/', import.meta.url)
const sceneSlugs = ['wuxian', 'rift', 'ginkgo-courtyard', 'stranded', 'cyberhouse']
const originalFilms = sceneSlugs.map((slug) => `films/${slug}-4k.mp4`)
const streamPlaylists = sceneSlugs.map((slug) => `films/streams/${slug}/index.m3u8`)

function checkMedia(streamFilms) {
  const required = [
    'portrait.jpg',
    'films/hero-reel.mp4',
    'gallery/temple-entrance-thumb.webp',
    ...['hero-reel', ...sceneSlugs].map((slug) => `posters/${slug}.webp`),
    ...(streamFilms ? streamPlaylists : originalFilms),
  ]
  const missing = required.filter((file) => !existsSync(new URL(file, mediaRoot)))
  if (missing.length > 0) {
    throw new Error(`Portfolio media is missing from public/media: ${missing.join(', ')}`)
  }
  if (!streamFilms) return

  for (const playlist of streamPlaylists) {
    const url = new URL(playlist, mediaRoot)
    const source = readFileSync(url, 'utf8')
    const segments = source.split(/\r?\n/).filter((line) => line && !line.startsWith('#'))
    const initialization = source.match(/^#EXT-X-MAP:URI="([^"]+)"/m)?.[1]
    if (!initialization || segments.length === 0 || !source.includes('#EXT-X-ENDLIST')) {
      throw new Error(`Incomplete portfolio video playlist: ${playlist}`)
    }
    for (const file of [initialization, ...segments]) {
      if (!existsSync(new URL(file, url))) {
        throw new Error(`Missing segment ${file} in ${playlist}`)
      }
    }
  }

  const maxEdgeOneFileSize = 25 * 1024 * 1024
  for (const file of readdirSync(mediaRoot, { recursive: true, withFileTypes: true })) {
    if (file.isFile() && statSync(`${file.parentPath}/${file.name}`).size > maxEdgeOneFileSize) {
      throw new Error(`Portfolio media file exceeds the EdgeOne size limit: ${file.name}`)
    }
  }
}

function portfolioHtml(streamFilms) {
  return {
    name: 'portfolio-html',
    apply: 'build',
    generateBundle: {
      order: 'post',
      handler(_options, bundle) {
        const page = bundle['index.html']
        const source = String(page.source)
        const entryTag = source.match(/<script\b[^>]*\bsrc="\.\/([^"]+\.js)"[^>]*><\/script>/)
        const entry = entryTag && bundle[entryTag[1]]
        if (entry?.type !== 'chunk' || entry.imports.length) {
          throw new Error('The portfolio page needs a single startup bundle.')
        }
        if (streamFilms ? entry.fileName.includes('/') : entry.dynamicImports.length > 0) {
          throw new Error('The portfolio startup bundle has incompatible dependency paths.')
        }

        const html = source
          .replace(entryTag[0], () => '<script type="module">' + entry.code.replace(/<\/script/gi, '<\\/script') + '</script>')
          .replace(/<link rel="stylesheet"[^>]*\bhref="\.\/([^"]+\.css)"[^>]*>/g, (_tag, path) => {
            const css = Buffer.from(bundle[path].source).toString('utf8')
            return '<style>' + css.replace(/<\/style/gi, '<\\/style') + '</style>'
          })

        if (streamFilms) {
          page.source = html
        } else {
          this.emitFile({ type: 'asset', fileName: '打开作品集.html', source: html })
        }
      },
    },
  }
}

export default defineConfig(({ command }) => {
  const streamFilms = !originalFilms.every((file) => existsSync(new URL(file, mediaRoot)))
  if (command === 'build') checkMedia(streamFilms)

  return {
    base: './',
    define: { __PORTFOLIO_STREAM_FILMS__: JSON.stringify(streamFilms) },
    plugins: [react(), portfolioHtml(streamFilms)],
    // The inlined entry resolves lazy chunks relative to the HTML file.
    build: streamFilms ? { rolldownOptions: { output: { entryFileNames: '[name]-[hash].js' } } } : undefined,
  }
})
