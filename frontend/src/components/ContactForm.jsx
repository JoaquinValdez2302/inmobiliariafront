import { useState } from 'react'
import { contactoService, inmueblesService } from '../services/api'

export default function ContactForm({ mensajeInicial = '', inmuebleId = null, campos = [] }) {
  const [datos, setDatos] = useState(() => ({
    nombre: '',
    apellido: '',
    email: '',
    telefono: '',
    mensaje: mensajeInicial,
    ...Object.fromEntries(campos.map((campo) => [campo.name, ''])),
  }))
  const [estado, setEstado] = useState('idle')
  const [error, setError] = useState('')

  const cambiar = (e) => setDatos({ ...datos, [e.target.name]: e.target.value })

  const enviar = async (e) => {
    e.preventDefault()
    setEstado('enviando')
    setError('')

    const detalles = campos
      .filter((campo) => datos[campo.name])
      .map((campo) => `${campo.placeholder}: ${datos[campo.name]}`)
    const mensaje = detalles.length ? `${datos.mensaje}\n\n${detalles.join('\n')}` : datos.mensaje

    const payload = {
      nombre: datos.nombre,
      apellido: datos.apellido,
      correoElectronico: datos.email,
      numeroTelefono: datos.telefono,
      mensaje,
      ...(inmuebleId && { inmuebleId }),
    }

    try {
      if (inmuebleId) {
        await inmueblesService.enviarConsultaPublica(inmuebleId, payload)
      } else {
        await contactoService.enviar(payload)
      }
      setEstado('ok')
    } catch (err) {
      console.error('Error al enviar la consulta:', err)
      setError(err.message || 'No pudimos enviar tu consulta. Intentá nuevamente.')
      setEstado('idle')
    }
  }

  if (estado === 'ok') {
    return <p className="form-ok">¡Gracias {datos.nombre}! Recibimos tu consulta y te contactaremos a la brevedad.</p>
  }

  return (
    <form className="form" onSubmit={enviar}>
      <input name="nombre" placeholder="Nombre" value={datos.nombre} onChange={cambiar} required />
      <input name="apellido" placeholder="Apellido" value={datos.apellido} onChange={cambiar} required />
      <input name="email" type="email" placeholder="Email" value={datos.email} onChange={cambiar} required />
      <input name="telefono" type="tel" placeholder="Teléfono" value={datos.telefono} onChange={cambiar} />
      {campos.map((c) => (
        <input key={c.name} name={c.name} placeholder={c.placeholder} value={datos[c.name] ?? ''} onChange={cambiar} />
      ))}
      <textarea name="mensaje" rows="4" placeholder="Mensaje" value={datos.mensaje} onChange={cambiar} required />
      {error && <p className="form-error">{error}</p>}
      <button className="btn" disabled={estado === 'enviando'}>
        {estado === 'enviando' ? 'Enviando...' : 'Enviar consulta'}
      </button>
    </form>
  )
}
