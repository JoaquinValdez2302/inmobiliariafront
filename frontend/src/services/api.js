// src/services/api.js

const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')

/**
 * Función genérica para realizar peticiones al backend en Go.
 * Devuelve el sobre completo ({ data, meta }) para conservar la paginación.
 */
async function fetchAPI(endpoint, options = {}) {
  const token = localStorage.getItem('token')

  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  })

  if (response.status === 204) {
    return null
  }

  let result = null
  try {
    result = await response.json()
  } catch {
    throw new Error('La respuesta del servidor no es válida.')
  }

  if (!response.ok) {
    throw new Error(result?.error?.message || 'Ocurrió un error en la solicitud')
  }

  return result
}

const dataOf = (result) => result?.data ?? result

export const inmueblesService = {
  async listar(filtros = {}) {
    const params = new URLSearchParams()
    Object.entries(filtros).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value)
      }
    })

    const queryString = params.toString() ? `?${params.toString()}` : ''
    const result = await fetchAPI(`/api/v1/inmuebles${queryString}`)
    return {
      data: result?.data ?? [],
      meta: result?.meta ?? { page: 1, pageSize: 20, total: 0, totalPages: 0 },
    }
  },

  async obtenerPorId(id) {
    return dataOf(await fetchAPI(`/api/v1/inmuebles/${id}`))
  },

  async enviarConsultaPublica(inmuebleId, datosConsulta) {
    return dataOf(
      await fetchAPI(`/api/v1/inmuebles/${inmuebleId}/consultas`, {
        method: 'POST',
        body: JSON.stringify(datosConsulta),
      }),
    )
  },
}

export const contactoService = {
  async enviar(datosConsulta) {
    return dataOf(
      await fetchAPI('/api/v1/contacto', {
        method: 'POST',
        body: JSON.stringify(datosConsulta),
      }),
    )
  },
}
