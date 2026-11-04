import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from './AdminAuth'

const LINKS = [
  { to: '/admin', label: 'Resumen', end: true, icon: '▦' },
  { to: '/admin/propiedades', label: 'Propiedades', icon: '⌂' },
  { to: '/admin/consultas', label: 'Consultas', icon: '✉' },
  { to: '/admin/usuarios', label: 'Usuarios', icon: '♙', admin: true },
  { to: '/admin/perfil', label: 'Mi perfil', icon: '◉' },
]

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    navigate('/admin/login', { replace: true })
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <NavLink to="/admin" className="admin-brand">
          <span className="admin-brand-mark">A</span>
          <span>
            Adelson
            <small>Panel interno</small>
          </span>
        </NavLink>

        <nav className="admin-nav">
          {LINKS.filter((link) => !link.admin || user?.rol === 'Administrador').map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end}>
              <span aria-hidden="true">{link.icon}</span>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <span className="admin-avatar">{(user?.nombre?.[0] || 'A') + (user?.apellido?.[0] || '')}</span>
          <div>
            <strong>{user?.nombre} {user?.apellido}</strong>
            <small>{user?.rol}</small>
          </div>
          <button type="button" onClick={handleLogout} title="Cerrar sesión">Salir</button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <NavLink to="/" target="_blank" rel="noreferrer">Ver sitio público ↗</NavLink>
          <span>{user?.correoElectronico}</span>
        </header>
        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
