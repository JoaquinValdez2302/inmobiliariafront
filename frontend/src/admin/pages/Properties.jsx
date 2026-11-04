import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api, query } from '../../services/api'
import { useAuth } from '../AdminAuth'

const STATUSES = ['Disponible', 'Reservado', 'Vendido', 'Alquilado', 'Oculto']

export default function Properties() {
  const { user } = useAuth()
  const [params, setParams] = useSearchParams()
  const [data, setData] = useState([])
  const [meta, setMeta] = useState({ page: 1, total: 0, totalPages: 1 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refresh, setRefresh] = useState(0)

  const filters = {
    q: params.get('q') || '',
    estado: params.get('estado') || '',
    tipoOperacion: params.get('tipoOperacion') || '',
    incluirEliminados: user?.rol === 'Administrador' && params.get('incluirEliminados') === 'true',
    page: params.get('page') || '1',
    pageSize: '20',
  }

  useEffect(() => {
    document.title = 'Propiedades | Panel Adelson'
    setLoading(true)
    setError('')
    api.get(`/api/v1/inmuebles${query(filters)}`)
      .then((result) => {
        setData(result.data || [])
        setMeta(result.meta || {})
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params, refresh, user?.rol])

  function updateFilter(key, value) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    if (key !== 'page') next.delete('page')
    setParams(next)
  }

  async function remove(property) {
    if (!window.confirm(`¿Ocultar "${property.titulo}"? Podrás restaurarla desde Incluir eliminadas.`)) return
    try {
      await api.delete(`/api/v1/inmuebles/${property.id}`)
      setRefresh((value) => value + 1)
    } catch (err) {
      setError(err.message)
    }
  }

  async function restore(property) {
    try {
      await api.post(`/api/v1/inmuebles/${property.id}/restaurar`)
      setRefresh((value) => value + 1)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div>
      <div className="admin-page-title">
        <div>
          <span className="admin-eyebrow">Cartera</span>
          <h1>Propiedades</h1>
          <p>{meta.total || 0} inmuebles registrados.</p>
        </div>
        <Link className="admin-btn admin-btn-primary" to="/admin/propiedades/nueva">+ Nueva propiedad</Link>
      </div>

      <div className="admin-toolbar">
        <input placeholder="Buscar por título, barrio o ciudad..." value={filters.q} onChange={(e) => updateFilter('q', e.target.value)} />
        <select value={filters.tipoOperacion} onChange={(e) => updateFilter('tipoOperacion', e.target.value)}>
          <option value="">Toda operación</option>
          <option value="Venta">Venta</option>
          <option value="Alquiler">Alquiler</option>
          <option value="Alquiler Temporario">Alquiler temporario</option>
        </select>
        <select value={filters.estado} onChange={(e) => updateFilter('estado', e.target.value)}>
          <option value="">Todo estado</option>
          {STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
        </select>
        {user?.rol === 'Administrador' && (
          <label className="admin-check">
            <input type="checkbox" checked={filters.incluirEliminados} onChange={(e) => updateFilter('incluirEliminados', e.target.checked ? 'true' : '')} />
            Incluir eliminadas
          </label>
        )}
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}
      {loading ? <div className="admin-loading">Cargando propiedades...</div> : (
        <section className="admin-card">
          {data.length ? (
            <div className="admin-table-wrap">
              <table className="admin-table admin-table-properties">
                <thead><tr><th>Inmueble</th><th>Operación</th><th>Precio</th><th>Estado</th><th /></tr></thead>
                <tbody>
                  {data.map((property) => {
                    const cover = property.imagenes?.[0]?.urlArchivo
                    const deleted = Boolean(property.deletedAt)
                    return (
                      <tr key={property.id} className={deleted ? 'is-deleted' : ''}>
                        <td>
                          <div className="admin-property-cell">
                            <div className="admin-thumb">{cover ? <img src={cover} alt="" /> : <span>Sin foto</span>}</div>
                            <div>
                              <Link to={`/admin/propiedades/${property.id}`}><strong>{property.titulo}</strong></Link>
                              <small>{[property.barrio, property.ciudad].filter(Boolean).join(', ') || 'Sin ubicación'}</small>
                            </div>
                          </div>
                        </td>
                        <td>{property.tipoOperacion}<small>{property.tipoInmueble}</small></td>
                        <td>{formatPrice(property.precio, property.moneda)}</td>
                        <td><span className={`admin-badge status-${slug(property.estado)}`}>{property.estado}</span>{deleted && <small>Eliminada</small>}</td>
                        <td className="admin-actions">
                          <Link to={`/admin/propiedades/${property.id}`}>Editar</Link>
                          {deleted ? <button type="button" onClick={() => restore(property)}>Restaurar</button> : <button type="button" className="danger" onClick={() => remove(property)}>Eliminar</button>}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          ) : <div className="admin-empty">No hay propiedades con esos filtros.</div>}
        </section>
      )}

      {meta.totalPages > 1 && (
        <div className="admin-pagination">
          <button type="button" disabled={meta.page <= 1} onClick={() => updateFilter('page', String(meta.page - 1))}>← Anterior</button>
          <span>Página {meta.page} de {meta.totalPages}</span>
          <button type="button" disabled={meta.page >= meta.totalPages} onClick={() => updateFilter('page', String(meta.page + 1))}>Siguiente →</button>
        </div>
      )}
    </div>
  )
}

function slug(value = '') {
  return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-')
}

function formatPrice(price, currency) {
  return new Intl.NumberFormat('es-AR', { style: 'currency', currency: currency === 'Dólares' ? 'USD' : 'ARS', maximumFractionDigits: 0 }).format(price || 0)
}
