import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

function offlinePreview() {
  return {
    name: 'portfolio-offline-preview',
    apply: 'build',
    generateBundle: {
      order: 'post',
      handler(_options, bundle) {
        const html = String(bundle['index.html'].source)
          .replace(/<script\b[^>]*\bsrc="\.\/([^"]+\.js)"[^>]*><\/script>/g, (_tag, path) => {
            const chunk = bundle[path]
            if (chunk.imports.length || chunk.dynamicImports.length) {
              throw new Error('The offline preview needs a single JavaScript bundle.')
            }
            return '<script type="module">' + chunk.code.replace(/<\/script/gi, '<\\/script') + '</script>'
          })
          .replace(/<link rel="stylesheet"[^>]*\bhref="\.\/([^"]+\.css)"[^>]*>/g, (_tag, path) => {
            const css = Buffer.from(bundle[path].source).toString('utf8')
            return '<style>' + css.replace(/<\/style/gi, '<\\/style') + '</style>'
          })
        this.emitFile({ type: 'asset', fileName: '打开作品集.html', source: html })
      },
    },
  }
}

export default defineConfig({
  base: './',
  plugins: [react(), offlinePreview()],
})
