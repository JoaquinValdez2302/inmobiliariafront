import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api, query } from '../../services/api'
import { useAuth } from '../AdminAuth'

const STATUSES = ['Pendiente', 'Contactado', 'Visita Agendada', 'Descartado', 'Cerrado']
const LABELS = { Pendiente: 'Pendiente', Contactado: 'Contactado', 'Visita Agendada': 'Visita agendada', Descartado: 'Descartado', Cerrado: 'Cerrado' }

export default function Inquiries() {
  const { user } = useAuth()
  const [params, setParams] = useSearchParams()
  const [data, setData] = useState([])
  const [meta, setMeta] = useState({})
  const [agents, setAgents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    document.title = 'Consultas | Panel Adelson'
    if (user?.rol === 'Administrador') {
      api.get('/api/v1/usuarios/agentes').then((result) => setAgents(result.data || [])).catch(() => {})
    }
  }, [user?.rol])

  useEffect(() => {
    setLoading(true)
    setError('')
    api.get(`/api/v1/consultas${query({
      q: params.get('q') || '',
      estado: params.get('estado') || '',
      agenteId: params.get('agenteId') || '',
      page: params.get('page') || '1',
      pageSize: '20',
    })}`)
      .then((result) => {
        setData(result.data || [])
        setMeta(result.meta || {})
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [params])

  function update(key, value) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    if (key !== 'page') next.delete('page')
    setParams(next)
  }

  return (
    <div>
      <div className="admin-page-title">
        <div>
          <span className="admin-eyebrow">Contactos</span>
          <h1>Consultas</h1>
          <p>{meta.total || 0} consultas recibidas.</p>
        </div>
      </div>

      <div className="admin-toolbar">
        <input placeholder="Buscar por cliente, email o propiedad..." value={params.get('q') || ''} onChange={(e) => update('q', e.target.value)} />
        <select value={params.get('estado') || ''} onChange={(e) => update('estado', e.target.value)}>
          <option value="">Todo estado</option>
          {STATUSES.map((status) => <option key={status} value={status}>{LABELS[status]}</option>)}
        </select>
        {user?.rol === 'Administrador' && (
          <select value={params.get('agenteId') || ''} onChange={(e) => update('agenteId', e.target.value)}>
            <option value="">Todo el equipo</option>
            {agents.map((agent) => <option key={agent.id} value={agent.id}>{agent.nombre} {agent.apellido}</option>)}
          </select>
        )}
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}
      {loading ? <div className="admin-loading">Cargando consultas...</div> : (
        <section className="admin-card">
          {data.length ? (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead><tr><th>Contacto</th><th>Propiedad</th><th>Agente</th><th>Estado</th><th>Fecha</th><th /></tr></thead>
                <tbody>
                  {data.map((item) => (
                    <tr key={item.id}>
                      <td><Link to={`/admin/consultas/${item.id}`}><strong>{item.clienteNombre}</strong><small>{item.clienteCorreoElectronico}</small></Link></td>
                      <td>{item.inmuebleTitulo || 'Consulta general'}{item.inmuebleId && <small><Link to={`/admin/propiedades/${item.inmuebleId}`}>Ver propiedad</Link></small>}</td>
                      <td>{item.agenteNombre || 'Sin asignar'}</td>
                      <td><span className={`admin-badge status-${slug(item.estadoSeguimiento)}`}>{LABELS[item.estadoSeguimiento] || item.estadoSeguimiento}</span></td>
                      <td>{formatDate(item.fechaHora)}</td>
                      <td className="admin-actions"><Link to={`/admin/consultas/${item.id}`}>Abrir</Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <div className="admin-empty">No hay consultas con esos filtros.</div>}
        </section>
      )}

      {meta.totalPages > 1 && (
        <div className="admin-pagination">
          <button type="button" disabled={meta.page <= 1} onClick={() => update('page', String(meta.page - 1))}>← Anterior</button>
          <span>Página {meta.page} de {meta.totalPages}</span>
          <button type="button" disabled={meta.page >= meta.totalPages} onClick={() => update('page', String(meta.page + 1))}>Siguiente →</button>
        </div>
      )}
    </div>
  )
}

function slug(value = '') {
  return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-')
}

function formatDate(value) {
  return new Intl.DateTimeFormat('es-AR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(value))
}
