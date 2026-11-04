const API_ORIGIN = 'https://adelson-backend.onrender.com'
const MEDIA_PREFIX = '/media/'

export default {
  async fetch(request, env) {
    const url = new URL(request.url)

    if (url.pathname === '/api' || url.pathname.startsWith('/api/')) {
      return proxyAPI(request, url)
    }
    if (url.pathname.startsWith(MEDIA_PREFIX)) {
      return serveMedia(request, url, env)
    }
    return env.ASSETS.fetch(request)
  },
}

async function proxyAPI(request, url) {
  const target = new URL(url.pathname + url.search, API_ORIGIN)
  const headers = new Headers(request.headers)
  headers.set('X-Forwarded-Host', url.host)
  headers.set('X-Forwarded-Proto', url.protocol.replace(':', ''))
  if (request.headers.get('CF-Connecting-IP')) {
    headers.set('X-Forwarded-For', request.headers.get('CF-Connecting-IP'))
  }

  const init = {
    method: request.method,
    headers,
    redirect: 'manual',
  }
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    init.body = request.body
  }

  const response = await fetch(target, init)
  const outgoing = new Headers()
  for (const [key, value] of response.headers) {
    if (key.toLowerCase() !== 'set-cookie') outgoing.append(key, value)
  }
  for (const cookie of response.headers.getSetCookie?.() ?? []) {
    outgoing.append('Set-Cookie', cookie)
  }
  outgoing.delete('strict-transport-security')
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: outgoing,
  })
}

async function serveMedia(request, url, env) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method not allowed', { status: 405 })
  }
  if (!env.IMAGES) {
    return new Response('Media bucket is not configured', { status: 503 })
  }

  const key = decodeURIComponent(url.pathname.slice(MEDIA_PREFIX.length))
  if (!key.startsWith('inmuebles/') || key.includes('..')) {
    return new Response('Not found', { status: 404 })
  }

  const cache = caches.default
  const cacheKey = new Request(url.toString(), { method: 'GET' })
  let response = await cache.match(cacheKey)
  if (response) {
    return response
  }

  const object = await env.IMAGES.get(key)
  if (!object) {
    return new Response('Not found', { status: 404 })
  }

  const headers = new Headers()
  object.writeHttpMetadata(headers)
  headers.set('etag', object.httpEtag)
  headers.set('Cache-Control', 'public, max-age=31536000, immutable')
  headers.set('X-Content-Type-Options', 'nosniff')

  response = new Response(request.method === 'HEAD' ? null : object.body, { headers })
  if (request.method === 'GET') {
    await cache.put(cacheKey, response.clone())
  }
  return response
}
