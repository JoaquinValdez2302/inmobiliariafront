import { Route, Routes } from 'react-router-dom'
import { AuthProvider, RequireAdmin, RequireAuth } from './AdminAuth'
import AdminLayout from './AdminLayout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Properties from './pages/Properties'
import PropertyForm from './pages/PropertyForm'
import Inquiries from './pages/Inquiries'
import InquiryDetail from './pages/InquiryDetail'
import Users from './pages/Users'
import Profile from './pages/Profile'

export default function AdminApp() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="login" element={<Login />} />
        <Route element={<RequireAuth />}>
          <Route element={<AdminLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="propiedades" element={<Properties />} />
            <Route path="propiedades/nueva" element={<PropertyForm />} />
            <Route path="propiedades/:id" element={<PropertyForm />} />
            <Route path="consultas" element={<Inquiries />} />
            <Route path="consultas/:id" element={<InquiryDetail />} />
            <Route path="usuarios" element={<RequireAdmin><Users /></RequireAdmin>} />
            <Route path="perfil" element={<Profile />} />
            <Route path="*" element={<div className="admin-empty">Página no encontrada.</div>} />
          </Route>
        </Route>
      </Routes>
    </AuthProvider>
  )
}
