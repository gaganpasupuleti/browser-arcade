import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import handler from 'serve-handler'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = join(__dirname, '..')
const port = Number(process.env.PORT) || 3000

const paused =
  process.env.PAUSE_PUBLIC_ACCESS === '1' ||
  process.env.PAUSE_PUBLIC_ACCESS === 'true'

if (paused) {
  const maintenancePath = join(root, 'public', 'maintenance.html')
  const body = await readFile(maintenancePath, 'utf8')

  createServer((_req, res) => {
    res.writeHead(503, {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'Retry-After': '86400',
    })
    res.end(body)
  }).listen(port, '0.0.0.0', () => {
    console.log(`Arcade paused — maintenance only on :${port}`)
  })
} else {
  const dist = join(root, 'dist')
  createServer((req, res) =>
    handler(req, res, {
      public: dist,
      rewrites: [{ source: '**', destination: '/index.html' }],
    }),
  ).listen(port, '0.0.0.0', () => {
    console.log(`Arcade live on :${port}`)
  })
}