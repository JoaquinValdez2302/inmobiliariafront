import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../../services/api'
import { useAuth } from '../AdminAuth'

const STATUSES = ['Pendiente', 'Contactado', 'Visita Agendada', 'Descartado', 'Cerrado']
const LABELS = { Pendiente: 'Pendiente', Contactado: 'Contactado', 'Visita Agendada': 'Visita agendada', Descartado: 'Descartado', Cerrado: 'Cerrado' }

export default function InquiryDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const [inquiry, setInquiry] = useState(null)
  const [agents, setAgents] = useState([])
  const [form, setForm] = useState({ estadoSeguimiento: '', notasInternas: '', agenteAsignadoId: '' })
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    document.title = 'Detalle de consulta | Panel Adelson'
    api.get(`/api/v1/consultas/${id}`)
      .then((result) => {
        setInquiry(result.data)
        setForm({
          estadoSeguimiento: result.data.estadoSeguimiento,
          notasInternas: result.data.notasInternas || '',
          agenteAsignadoId: result.data.agenteAsignadoId || '',
        })
      })
      .catch((err) => setError(err.message))
    if (user?.rol === 'Administrador') {
      api.get('/api/v1/usuarios/agentes').then((result) => setAgents(result.data || [])).catch(() => {})
    }
  }, [id, user?.rol])

  async function save(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setSaved(false)
    try {
      const payload = {
        estadoSeguimiento: form.estadoSeguimiento,
        notasInternas: form.notasInternas,
      }
      if (user?.rol === 'Administrador') payload.agenteAsignadoId = form.agenteAsignadoId
      const result = await api.patch(`/api/v1/consultas/${id}`, payload)
      setInquiry(result.data)
      setSaved(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (!inquiry && !error) return <div className="admin-loading">Cargando consulta...</div>
  if (!inquiry) return <div className="admin-alert admin-alert-error">{error}</div>

  return (
    <div>
      <div className="admin-page-title">
        <div>
          <Link className="admin-back" to="/admin/consultas">← Volver a consultas</Link>
          <h1>Consulta de {inquiry.clienteNombre}</h1>
          <p>{formatDate(inquiry.fechaHora)} · {inquiry.canalOrigen}</p>
        </div>
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}
      {saved && <div className="admin-alert admin-alert-success">Consulta actualizada.</div>}

      <div className="admin-detail-grid">
        <section className="admin-card">
          <h2>Datos del contacto</h2>
          <dl className="admin-details">
            <dt>Nombre</dt><dd>{inquiry.clienteNombre}</dd>
            <dt>Email</dt><dd><a href={`mailto:${inquiry.clienteCorreoElectronico}`}>{inquiry.clienteCorreoElectronico}</a></dd>
            <dt>Teléfono</dt><dd>{inquiry.clienteTelefono || 'No informado'}</dd>
            <dt>Propiedad</dt><dd>{inquiry.inmuebleTitulo ? <Link to={`/admin/propiedades/${inquiry.inmuebleId}`}>{inquiry.inmuebleTitulo}</Link> : 'Consulta general'}</dd>
            <dt>Mensaje</dt><dd>{inquiry.notasInternas || 'Sin mensaje.'}</dd>
          </dl>
        </section>

        <form className="admin-card" onSubmit={save}>
          <h2>Seguimiento</h2>
          <label>Estado<select value={form.estadoSeguimiento} onChange={(e) => setForm({ ...form, estadoSeguimiento: e.target.value })}>{STATUSES.map((status) => <option key={status} value={status}>{LABELS[status]}</option>)}</select></label>
          {user?.rol === 'Administrador' && (
            <label>Agente asignado
              <select value={form.agenteAsignadoId} onChange={(e) => setForm({ ...form, agenteAsignadoId: e.target.value })}>
                <option value="">Sin asignar</option>
                {agents.map((agent) => <option key={agent.id} value={agent.id}>{agent.nombre} {agent.apellido}</option>)}
              </select>
            </label>
          )}
          <label>Notas internas<textarea rows="6" value={form.notasInternas} onChange={(e) => setForm({ ...form, notasInternas: e.target.value })} /></label>
          <button className="admin-btn admin-btn-primary" type="submit" disabled={saving}>{saving ? 'Guardando...' : 'Guardar seguimiento'}</button>
        </form>
      </div>
    </div>
  )
}

function formatDate(value) {
  return new Intl.DateTimeFormat('es-AR', { dateStyle: 'long', timeStyle: 'short' }).format(new Date(value))
}
