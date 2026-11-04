import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../services/api'
import { useAuth } from '../AdminAuth'

const STATUS_LABELS = {
  Pendiente: 'Pendiente',
  Contactado: 'Contactado',
  'Visita Agendada': 'Visita agendada',
  Descartado: 'Descartado',
  Cerrado: 'Cerrado',
}

export default function Dashboard() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    document.title = 'Resumen | Panel Adelson'
    api.get('/api/v1/dashboard')
      .then((result) => setData(result.data))
      .catch((err) => setError(err.message))
  }, [])

  if (error) return <div className="admin-alert admin-alert-error">{error}</div>
  if (!data) return <div className="admin-loading">Cargando resumen...</div>

  return (
    <div>
      <div className="admin-page-title">
        <div>
          <span className="admin-eyebrow">Panel {user?.rol === 'Administrador' ? 'administrador' : 'de agente'}</span>
          <h1>Hola, {user?.nombre}</h1>
          <p>Este es el estado actual de la cartera.</p>
        </div>
        <Link className="admin-btn admin-btn-primary" to="/admin/propiedades/nueva">+ Nueva propiedad</Link>
      </div>

      <div className="admin-stats">
        <div className="admin-stat"><span>Propiedades activas</span><strong>{data.inmueblesActivos}</strong><small>{data.inmueblesOcultos} ocultas</small></div>
        <div className="admin-stat"><span>Consultas pendientes</span><strong>{data.consultasPendientes}</strong><small>{data.consultasUltimos7Dias} en los últimos 7 días</small></div>
        <div className="admin-stat"><span>Usuarios activos</span><strong>{data.usuariosActivos}</strong><small>equipo interno</small></div>
      </div>

      <section className="admin-card">
        <div className="admin-card-title">
          <h2>Últimas consultas</h2>
          <Link to="/admin/consultas">Ver todas →</Link>
        </div>
        {data.ultimasConsultas?.length ? (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>Contacto</th><th>Propiedad</th><th>Estado</th><th>Fecha</th></tr></thead>
              <tbody>
                {data.ultimasConsultas.map((item) => (
                  <tr key={item.id}>
                    <td><Link to={`/admin/consultas/${item.id}`}><strong>{item.clienteNombre}</strong><small>{item.clienteCorreoElectronico}</small></Link></td>
                    <td>{item.inmuebleTitulo || 'Consulta general'}</td>
                    <td><span className={`admin-badge status-${slug(item.estadoSeguimiento)}`}>{STATUS_LABELS[item.estadoSeguimiento] || item.estadoSeguimiento}</span></td>
                    <td>{formatDate(item.fechaHora)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="admin-empty">Todavía no hay consultas.</div>
        )}
      </section>
    </div>
  )
}

function slug(value = '') {
  return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-')
}

function formatDate(value) {
  return new Intl.DateTimeFormat('es-AR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(value))
}
