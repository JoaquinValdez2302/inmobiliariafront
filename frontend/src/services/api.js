const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')

let accessToken = null
let refreshPromise = null

export function setAccessToken(token) {
  accessToken = token || null
}

export function getAccessToken() {
  return accessToken
}

async function parseResponse(response) {
  if (response.status === 204) return null
  let result = null
  try {
    result = await response.json()
  } catch {
    throw new Error('La respuesta del servidor no es válida.')
  }
  if (!response.ok) {
    const error = new Error(result?.error?.message || 'Ocurrió un error en la solicitud')
    error.code = result?.error?.code
    error.status = response.status
    throw error
  }
  return result
}

async function refreshSession() {
  if (!refreshPromise) {
    refreshPromise = fetch(`${API_URL}/api/v1/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((result) => {
        if (result?.data?.accessToken) {
          setAccessToken(result.data.accessToken)
          return true
        }
        setAccessToken(null)
        return false
      })
      .catch(() => {
        setAccessToken(null)
        return false
      })
      .finally(() => {
        refreshPromise = null
      })
  }
  return refreshPromise
}

async function request(endpoint, options = {}, retry = true) {
  const headers = new Headers(options.headers || {})
  if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`)

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
    credentials: 'include',
  })

  if (response.status === 401 && retry && !endpoint.startsWith('/api/v1/auth/')) {
    const refreshed = await refreshSession()
    if (refreshed) return request(endpoint, options, false)
  }
  return parseResponse(response)
}

export async function login(correoElectronico, contrasena) {
  const result = await request('/api/v1/auth/login', {
    method: 'POST',
    body: JSON.stringify({ correoElectronico, contrasena }),
  }, false)
  setAccessToken(result?.data?.accessToken)
  return result?.data
}

export async function restoreSession() {
  const refreshed = await refreshSession()
  if (!refreshed) return null
  const result = await request('/api/v1/auth/me')
  return result?.data ?? null
}

export async function logout() {
  try {
    await request('/api/v1/auth/logout', { method: 'POST' }, false)
  } finally {
    setAccessToken(null)
  }
}

export const api = {
  get: (endpoint) => request(endpoint),
  post: (endpoint, body) => request(endpoint, { method: 'POST', body: JSON.stringify(body) }),
  patch: (endpoint, body) => request(endpoint, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: (endpoint) => request(endpoint, { method: 'DELETE' }),
  request,
}

const dataOf = (result) => result?.data ?? result

export function query(params = {}) {
  const search = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') search.append(key, value)
  })
  const value = search.toString()
  return value ? `?${value}` : ''
}

export const inmueblesService = {
  async listar(filtros = {}) {
    const result = await request(`/api/v1/inmuebles${query(filtros)}`)
    return {
      data: result?.data ?? [],
      meta: result?.meta ?? { page: 1, pageSize: 20, total: 0, totalPages: 0 },
    }
  },

  async obtenerPorId(id) {
    return dataOf(await request(`/api/v1/inmuebles/${id}`))
  },

  async enviarConsultaPublica(inmuebleId, datosConsulta) {
    return dataOf(
      await request(`/api/v1/inmuebles/${inmuebleId}/consultas`, {
        method: 'POST',
        body: JSON.stringify(datosConsulta),
      }),
    )
  },
}

export const contactoService = {
  async enviar(datosConsulta) {
    return dataOf(
      await request('/api/v1/contacto', {
        method: 'POST',
        body: JSON.stringify(datosConsulta),
      }),
    )
  },
}
