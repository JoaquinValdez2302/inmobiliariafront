import { useEffect, useState } from 'react'
import { api } from '../../services/api'

const EMPTY = { nombre: '', apellido: '', dni: '', correoElectronico: '', contrasena: '', rol: 'Agente' }

export default function Users() {
  const [users, setUsers] = useState([])
  const [meta, setMeta] = useState({})
  const [form, setForm] = useState(EMPTY)
  const [editing, setEditing] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    document.title = 'Usuarios | Panel Adelson'
    load()
  }, [])

  async function load() {
    try {
      const result = await api.get('/api/v1/usuarios?page=1&pageSize=100')
      setUsers(result.data || [])
      setMeta(result.meta || {})
    } catch (err) {
      setError(err.message)
    }
  }

  function startCreate() {
    setEditing(null)
    setForm(EMPTY)
    setShowForm(true)
    setNotice('')
    setError('')
  }

  function startEdit(user) {
    setEditing(user)
    setForm({ nombre: user.nombre, apellido: user.apellido, dni: user.dni, correoElectronico: user.correoElectronico, contrasena: '', rol: user.rol, estadoOperativo: user.estadoOperativo })
    setShowForm(true)
    setNotice('')
    setError('')
  }

  async function save(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setNotice('')
    try {
      if (editing) {
        const payload = {
          nombre: form.nombre,
          apellido: form.apellido,
          dni: form.dni,
          correoElectronico: form.correoElectronico,
          rol: form.rol,
          estadoOperativo: form.estadoOperativo,
        }
        if (form.contrasena) payload.contrasena = form.contrasena
        await api.patch(`/api/v1/usuarios/${editing.id}`, payload)
      } else {
        await api.post('/api/v1/usuarios', form)
      }
      setShowForm(false)
      setNotice(editing ? 'Usuario actualizado.' : 'Usuario creado.')
      await load()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function toggleStatus(user) {
    const next = user.estadoOperativo === 'Activo' ? 'Inactivo' : 'Activo'
    if (!window.confirm(`¿${next === 'Activo' ? 'Activar' : 'Desactivar'} a ${user.nombre} ${user.apellido}?`)) return
    try {
      await api.patch(`/api/v1/usuarios/${user.id}`, { estadoOperativo: next })
      setNotice('Estado actualizado.')
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div>
      <div className="admin-page-title">
        <div>
          <span className="admin-eyebrow">Equipo</span>
          <h1>Usuarios</h1>
          <p>{meta.total || users.length} cuentas internas.</p>
        </div>
        <button type="button" className="admin-btn admin-btn-primary" onClick={startCreate}>+ Nuevo usuario</button>
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}
      {notice && <div className="admin-alert admin-alert-success">{notice}</div>}

      {showForm && (
        <form className="admin-card admin-inline-form" onSubmit={save}>
          <div className="admin-card-title">
            <h2>{editing ? 'Editar usuario' : 'Nuevo usuario'}</h2>
            <button type="button" className="admin-link-btn" onClick={() => setShowForm(false)}>Cerrar</button>
          </div>
          <div className="admin-form-grid">
            <label>Nombre<input value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} required /></label>
            <label>Apellido<input value={form.apellido} onChange={(e) => setForm({ ...form, apellido: e.target.value })} required /></label>
            <label>DNI<input value={form.dni} onChange={(e) => setForm({ ...form, dni: e.target.value })} required /></label>
            <label>Email<input type="email" value={form.correoElectronico} onChange={(e) => setForm({ ...form, correoElectronico: e.target.value })} required /></label>
            <label>Rol<select value={form.rol} onChange={(e) => setForm({ ...form, rol: e.target.value })}><option value="Agente">Agente</option><option value="Administrador">Administrador</option></select></label>
            {editing && <label>Estado<select value={form.estadoOperativo} onChange={(e) => setForm({ ...form, estadoOperativo: e.target.value })}><option value="Activo">Activo</option><option value="Inactivo">Inactivo</option><option value="Suspendido">Suspendido</option></select></label>}
            <label>{editing ? 'Nueva contraseña (opcional)' : 'Contraseña'}<input type="password" minLength="8" value={form.contrasena} onChange={(e) => setForm({ ...form, contrasena: e.target.value })} required={!editing} autoComplete="new-password" /></label>
          </div>
          <div className="admin-form-actions">
            <button type="button" className="admin-btn admin-btn-outline" onClick={() => setShowForm(false)}>Cancelar</button>
            <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>{saving ? 'Guardando...' : 'Guardar'}</button>
          </div>
        </form>
      )}

      <section className="admin-card">
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>Usuario</th><th>Rol</th><th>Estado</th><th>Último acceso</th><th /></tr></thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td><strong>{user.nombre} {user.apellido}</strong><small>{user.correoElectronico} · DNI {user.dni}</small></td>
                  <td>{user.rol}</td>
                  <td><span className={`admin-badge status-${slug(user.estadoOperativo)}`}>{user.estadoOperativo}</span></td>
                  <td>{user.ultimoAcceso ? formatDate(user.ultimoAcceso) : 'Nunca'}</td>
                  <td className="admin-actions">
                    <button type="button" onClick={() => startEdit(user)}>Editar</button>
                    <button type="button" className={user.estadoOperativo === 'Activo' ? 'danger' : ''} onClick={() => toggleStatus(user)}>{user.estadoOperativo === 'Activo' ? 'Desactivar' : 'Activar'}</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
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
