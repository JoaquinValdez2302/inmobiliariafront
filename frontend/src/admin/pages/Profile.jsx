import { useEffect, useState } from 'react'
import { api } from '../../services/api'
import { useAuth } from '../AdminAuth'

export default function Profile() {
  const { user, updateUser } = useAuth()
  const [form, setForm] = useState({ nombre: '', apellido: '', dni: '' })
  const [passwords, setPasswords] = useState({ contrasena: '', repetir: '' })
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    document.title = 'Mi perfil | Panel Adelson'
    if (user) setForm({ nombre: user.nombre || '', apellido: user.apellido || '', dni: user.dni || '' })
  }, [user])

  async function saveProfile(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setNotice('')
    try {
      const result = await api.patch(`/api/v1/usuarios/${user.id}`, form)
      updateUser(result.data)
      setNotice('Datos actualizados.')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function savePassword(event) {
    event.preventDefault()
    setError('')
    setNotice('')
    if (passwords.contrasena !== passwords.repetir) {
      setError('Las contraseñas no coinciden.')
      return
    }
    if (passwords.contrasena.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.')
      return
    }
    setSaving(true)
    try {
      await api.patch(`/api/v1/usuarios/${user.id}`, { contrasena: passwords.contrasena })
      setPasswords({ contrasena: '', repetir: '' })
      setNotice('Contraseña actualizada. Las otras sesiones fueron cerradas.')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <div className="admin-page-title">
        <div>
          <span className="admin-eyebrow">Cuenta</span>
          <h1>Mi perfil</h1>
          <p>{user?.correoElectronico} · {user?.rol}</p>
        </div>
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}
      {notice && <div className="admin-alert admin-alert-success">{notice}</div>}

      <div className="admin-detail-grid">
        <form className="admin-card" onSubmit={saveProfile}>
          <h2>Datos personales</h2>
          <label>Nombre<input value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} required /></label>
          <label>Apellido<input value={form.apellido} onChange={(e) => setForm({ ...form, apellido: e.target.value })} required /></label>
          <label>DNI<input value={form.dni} onChange={(e) => setForm({ ...form, dni: e.target.value })} required /></label>
          <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>Guardar datos</button>
        </form>

        <form className="admin-card" onSubmit={savePassword}>
          <h2>Cambiar contraseña</h2>
          <label>Nueva contraseña<input type="password" minLength="8" value={passwords.contrasena} onChange={(e) => setPasswords({ ...passwords, contrasena: e.target.value })} required autoComplete="new-password" /></label>
          <label>Repetir contraseña<input type="password" minLength="8" value={passwords.repetir} onChange={(e) => setPasswords({ ...passwords, repetir: e.target.value })} required autoComplete="new-password" /></label>
          <button type="submit" className="admin-btn admin-btn-outline" disabled={saving}>Cambiar contraseña</button>
        </form>
      </div>
    </div>
  )
}
