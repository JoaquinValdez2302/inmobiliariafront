import { useEffect, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../AdminAuth'

export default function Login() {
  const { user, loading, login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    document.title = 'Ingreso | Adelson Inmobiliaria'
  }, [])

  if (!loading && user) {
    return <Navigate to={location.state?.from || '/admin'} replace />
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSending(true)
    try {
      await login(email.trim(), password)
      navigate(location.state?.from || '/admin', { replace: true })
    } catch (err) {
      setError(err.message || 'No se pudo iniciar sesión.')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="admin-login">
      <div className="admin-login-card">
        <div className="admin-brand admin-brand-center">
          <span className="admin-brand-mark">A</span>
          <span>
            Adelson
            <small>Inmobiliaria</small>
          </span>
        </div>
        <h1>Panel interno</h1>
        <p>Ingresá con tu cuenta para administrar propiedades y consultas.</p>
        <form onSubmit={handleSubmit}>
          <label>
            Correo electrónico
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" />
          </label>
          <label>
            Contraseña
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
          </label>
          {error && <div className="admin-alert admin-alert-error">{error}</div>}
          <button className="admin-btn admin-btn-primary" type="submit" disabled={sending}>
            {sending ? 'Ingresando...' : 'Ingresar'}
          </button>
        </form>
        <a className="admin-login-back" href="/">← Volver al sitio</a>
      </div>
    </div>
  )
}
