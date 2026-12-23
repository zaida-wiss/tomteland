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
    name: 'deployment-revision',
    generateBundle() {
      const revision = process.env.VERCEL_GIT_COMMIT_SHA ?? 'local'
      this.emitFile({ type: 'asset', fileName: 'revision.txt', source: revision })
    }
  }],
  server: {
    // Lyssnar på alla adresser, så att både localhost och 127.0.0.1 når utvecklingsvyn (#448).
    host: true,
    proxy: {
      '/socket.io': { target: `http://127.0.0.1:${process.env.TEST_API_PORT ?? 3000}`, ws: true }
    }
  }
})
