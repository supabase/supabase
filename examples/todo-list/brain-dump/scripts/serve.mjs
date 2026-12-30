import { createServer } from 'node:http'
import { Readable } from 'node:stream'
import app from '../supabase/compute/brain-dump/index.mjs'

const port = Number(process.env.PORT || 3000)
if (!Number.isInteger(port) || port < 1 || port > 65535)
  throw new Error('PORT must be an integer from 1 to 65535')

createServer(async (incoming, outgoing) => {
  try {
    const request = new Request(`http://127.0.0.1:${port}${incoming.url}`, {
      method: incoming.method,
      headers: incoming.headers,
      ...(!['GET', 'HEAD'].includes(incoming.method)
        ? { body: Readable.toWeb(incoming), duplex: 'half' }
        : {}),
    })
    const response = await app.fetch(request)
    outgoing.writeHead(response.status, Object.fromEntries(response.headers))
    if (response.body) Readable.fromWeb(response.body).pipe(outgoing)
    else outgoing.end()
  } catch {
    outgoing.writeHead(500, { 'Content-Type': 'text/plain' })
    outgoing.end('Unable to handle request')
  }
}).listen(port, '127.0.0.1', () => {
  console.log(`Brain Dump is running at http://127.0.0.1:${port}`)
})
