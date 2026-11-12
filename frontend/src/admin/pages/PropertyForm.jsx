import { lazy, Suspense, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../../services/api'
import { useAuth } from '../AdminAuth'
import ImageManager from '../components/ImageManager'

const LocationPicker = lazy(() => import('../components/LocationPicker'))

const EMPTY = {
  titulo: '', descripcion: '', tipoOperacion: 'Venta', tipoInmueble: 'Casa', estado: 'Disponible',
  precio: '', moneda: 'Dólares', montoExpensas: '', cantAmbientes: '', cantHabitaciones: '',
  cantBanos: '', cantCocheras: '', superficieTotal: '', superficieCubierta: '', calle: '',
  numero: '', barrio: '', ciudad: '', latitud: '', longitud: '', agenteId: '', caracteristicas: {},
}

const OPTIONS = {
  tipoOperacion: ['Venta', 'Alquiler', 'Alquiler Temporario'],
  tipoInmueble: ['Casa', 'Departamento', 'Terreno', 'Local Comercial', 'Galpón', 'Campo'],
  estado: ['Disponible', 'Reservado', 'Vendido', 'Alquilado', 'Oculto'],
  moneda: ['Dólares', 'Pesos'],
}

export default function PropertyForm() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const isAdmin = user?.rol === 'Administrador'
  const [form, setForm] = useState(EMPTY)
  const [agents, setAgents] = useState([])
  const [loading, setLoading] = useState(Boolean(id))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    document.title = `${id ? 'Editar' : 'Nueva'} propiedad | Panel Adelson`
    if (isAdmin) {
      api.get('/api/v1/usuarios/agentes').then((result) => setAgents(result.data || [])).catch(() => {})
    }
    if (id) {
      api.get(`/api/v1/inmuebles/${id}`)
        .then((result) => setForm(fromProperty(result.data)))
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false))
    }
  }, [id, isAdmin])

  function set(key, value) {
    setForm((current) => ({ ...current, [key]: value }))
    setSaved(false)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setSaved(false)
    try {
      const payload = toPayload(form)
      const result = id
        ? await api.patch(`/api/v1/inmuebles/${id}`, payload)
        : await api.post('/api/v1/inmuebles', payload)
      setSaved(true)
      if (!id) navigate(`/admin/propiedades/${result.data.id}`, { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="admin-loading">Cargando propiedad...</div>

  return (
    <div>
      <div className="admin-page-title">
        <div>
          <Link className="admin-back" to="/admin/propiedades">← Volver a propiedades</Link>
          <h1>{id ? 'Editar propiedad' : 'Nueva propiedad'}</h1>
          <p>Completá la información que se mostrará en el sitio público.</p>
        </div>
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}
      {saved && <div className="admin-alert admin-alert-success">Cambios guardados.</div>}

      <form onSubmit={handleSubmit} className="admin-form">
        <section className="admin-card">
          <h2>Información principal</h2>
          <label className="span-2">Título<input value={form.titulo} onChange={(e) => set('titulo', e.target.value)} required /></label>
          <label className="span-2">Descripción<textarea rows="5" value={form.descripcion} onChange={(e) => set('descripcion', e.target.value)} /></label>
          <label>Operación<select value={form.tipoOperacion} onChange={(e) => set('tipoOperacion', e.target.value)}>{OPTIONS.tipoOperacion.map((v) => <option key={v}>{v}</option>)}</select></label>
          <label>Tipo de inmueble<select value={form.tipoInmueble} onChange={(e) => set('tipoInmueble', e.target.value)}>{OPTIONS.tipoInmueble.map((v) => <option key={v}>{v}</option>)}</select></label>
          <label>Estado<select value={form.estado} onChange={(e) => set('estado', e.target.value)}>{OPTIONS.estado.map((v) => <option key={v}>{v}</option>)}</select></label>
          <label>Moneda<select value={form.moneda} onChange={(e) => set('moneda', e.target.value)}>{OPTIONS.moneda.map((v) => <option key={v}>{v}</option>)}</select></label>
          <label>Precio<input type="number" min="1" step="0.01" value={form.precio} onChange={(e) => set('precio', e.target.value)} required /></label>
          <label>Expensas<input type="number" min="0" step="0.01" value={form.montoExpensas} onChange={(e) => set('montoExpensas', e.target.value)} /></label>
          {isAdmin && (
            <label className="span-2">Agente responsable
              <select value={form.agenteId} onChange={(e) => set('agenteId', e.target.value)}>
                <option value="">Asignarme esta propiedad</option>
                {agents.map((agent) => <option key={agent.id} value={agent.id}>{agent.nombre} {agent.apellido} · {agent.correoElectronico}</option>)}
              </select>
            </label>
          )}
        </section>

        <section className="admin-card">
          <h2>Superficies y ambientes</h2>
          <label>Ambientes<input type="number" min="0" value={form.cantAmbientes} onChange={(e) => set('cantAmbientes', e.target.value)} /></label>
          <label>Habitaciones<input type="number" min="0" value={form.cantHabitaciones} onChange={(e) => set('cantHabitaciones', e.target.value)} /></label>
          <label>Baños<input type="number" min="0" value={form.cantBanos} onChange={(e) => set('cantBanos', e.target.value)} /></label>
          <label>Cocheras<input type="number" min="0" value={form.cantCocheras} onChange={(e) => set('cantCocheras', e.target.value)} /></label>
          <label>Superficie total (m²)<input type="number" min="0" step="0.01" value={form.superficieTotal} onChange={(e) => set('superficieTotal', e.target.value)} /></label>
          <label>Superficie cubierta (m²)<input type="number" min="0" step="0.01" value={form.superficieCubierta} onChange={(e) => set('superficieCubierta', e.target.value)} /></label>
        </section>

        <section className="admin-card">
          <h2>Ubicación</h2>
          <label>Calle<input value={form.calle} onChange={(e) => set('calle', e.target.value)} /></label>
          <label>Número<input value={form.numero} onChange={(e) => set('numero', e.target.value)} /></label>
          <label>Barrio<input value={form.barrio} onChange={(e) => set('barrio', e.target.value)} /></label>
          <label>Ciudad<input value={form.ciudad} onChange={(e) => set('ciudad', e.target.value)} /></label>
          <label>Latitud<input type="number" step="any" value={form.latitud} onChange={(e) => set('latitud', e.target.value)} /></label>
          <label>Longitud<input type="number" step="any" value={form.longitud} onChange={(e) => set('longitud', e.target.value)} /></label>
          <div className="span-2">
            <Suspense fallback={<div className="admin-loading">Cargando mapa...</div>}>
              <LocationPicker
                latitud={form.latitud}
                longitud={form.longitud}
                calle={form.calle}
                numero={form.numero}
                barrio={form.barrio}
                ciudad={form.ciudad}
                onChange={(latitud, longitud) => {
                  set('latitud', latitud)
                  set('longitud', longitud)
                }}
              />
            </Suspense>
          </div>
        </section>

        <div className="admin-form-actions">
          <Link className="admin-btn admin-btn-outline" to="/admin/propiedades">Cancelar</Link>
          <button className="admin-btn admin-btn-primary" type="submit" disabled={saving}>{saving ? 'Guardando...' : 'Guardar propiedad'}</button>
        </div>
      </form>

      {id && <ImageManager propertyId={id} />}
    </div>
  )
}

function fromProperty(property) {
  return {
    ...EMPTY,
    titulo: property.titulo || '',
    descripcion: property.descripcion || '',
    tipoOperacion: property.tipoOperacion || 'Venta',
    tipoInmueble: property.tipoInmueble || 'Casa',
    estado: property.estado || 'Disponible',
    precio: property.precio ?? '',
    moneda: property.moneda || 'Dólares',
    montoExpensas: property.montoExpensas ?? '',
    cantAmbientes: property.cantAmbientes ?? '',
    cantHabitaciones: property.cantHabitaciones ?? '',
    cantBanos: property.cantBanos ?? '',
    cantCocheras: property.cantCocheras ?? '',
    superficieTotal: property.superficieTotal ?? '',
    superficieCubierta: property.superficieCubierta ?? '',
    calle: property.calle || '',
    numero: property.numero || '',
    barrio: property.barrio || '',
    ciudad: property.ciudad || '',
    latitud: property.latitud ?? '',
    longitud: property.longitud ?? '',
    agenteId: property.agenteId || '',
    caracteristicas: property.caracteristicas || {},
  }
}

function toPayload(form) {
  const number = (value) => (value === '' || value === null ? null : Number(value))
  return {
    titulo: form.titulo.trim(),
    descripcion: form.descripcion.trim() || null,
    tipoOperacion: form.tipoOperacion,
    tipoInmueble: form.tipoInmueble,
    estado: form.estado,
    precio: Number(form.precio),
    moneda: form.moneda,
    montoExpensas: number(form.montoExpensas),
    cantAmbientes: number(form.cantAmbientes),
    cantHabitaciones: number(form.cantHabitaciones),
    cantBanos: number(form.cantBanos),
    cantCocheras: number(form.cantCocheras),
    superficieTotal: number(form.superficieTotal),
    superficieCubierta: number(form.superficieCubierta),
    calle: form.calle.trim() || null,
    numero: form.numero.trim() || null,
    barrio: form.barrio.trim() || null,
    ciudad: form.ciudad.trim() || null,
    latitud: number(form.latitud),
    longitud: number(form.longitud),
    agenteId: form.agenteId || undefined,
    caracteristicas: form.caracteristicas || {},
  }
}
