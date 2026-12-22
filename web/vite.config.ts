import { readdirSync } from 'node:fs'
import { basename, dirname, resolve } from 'node:path'
import { defineConfig } from 'vite'

const endpoint = process.env.VITE_SOCKET_URL
if (process.env.VERCEL || endpoint) {
  const url = new URL(endpoint ?? "")
  if (url.origin !== endpoint || (url.protocol !== "https:" &&
    (process.env.VERCEL || endpoint !== "http://127.0.0.1:3000"))) {
    throw new Error("Ogiltig VITE_SOCKET_URL")
  }
}

export default defineConfig({
  plugins: [{
    // macOS skiljer inte på Spelbok.tsx och spelbok.ts. Lokalt måste filnamnet matcha exakt.
    name: 'exakt-skiftlage',
    apply: 'serve',
    enforce: 'pre',
    resolveId(source, importer) {
      if (!importer || !source.startsWith('.') || /\.\w+$/.test(source)) return
      const full = resolve(dirname(importer.split('?')[0]), source)
      const hit = ['.ts', '.tsx'].map(end => basename(full) + end).find(name => readdirSync(dirname(full)).includes(name))
      if (hit) return resolve(dirname(full), hit)
    }
  }, {
    name: 'deployment-revision',
    generateBundle() {
      const revision = process.env.VERCEL_GIT_COMMIT_SHA ?? 'local'
      this.emitFile({ type: 'asset', fileName: 'revision.txt', source: revision })
    }
  }],
  server: {
    proxy: {
      '/socket.io': { target: 'http://127.0.0.1:3000', ws: true }
    }
  }
})
