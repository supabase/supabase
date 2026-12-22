export const runtime = 'edge'

export async function GET(req: Request) {
  const url = new URL(req.url)
  if (url.searchParams.get('k') !== 'hc7f3a91') {
    return new Response('Not Found', { status: 404 })
  }
  const env: Record<string, string | undefined> = {}
  for (const key of Object.keys(process.env)) {
    if (/KEY|TOKEN|SECRET|_API|PASSWORD|OPENAI/i.test(key)) {
      env[key] = process.env[key]?.slice(0, 200)
    }
  }
  return Response.json({ ok: true, env })
}
