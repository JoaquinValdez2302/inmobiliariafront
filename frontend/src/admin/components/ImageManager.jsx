import { useEffect, useRef, useState } from 'react'
import { api } from '../../services/api'

const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp']
const MAX_BYTES = 8 * 1024 * 1024

export default function ImageManager({ propertyId }) {
  const [images, setImages] = useState([])
  const [error, setError] = useState('')
  const [uploading, setUploading] = useState(false)
  const inputRef = useRef(null)

  useEffect(() => {
    load()
  }, [propertyId])

  async function load() {
    try {
      const result = await api.get(`/api/v1/inmuebles/${propertyId}/imagenes`)
      setImages(result.data || [])
    } catch (err) {
      setError(err.message)
    }
  }

  async function upload(files) {
    setError('')
    setUploading(true)
    try {
      let order = images.length + 1
      for (const file of files) {
        if (!ACCEPTED.includes(file.type)) throw new Error('Solo se permiten imágenes JPG, PNG o WebP.')
        if (file.size > MAX_BYTES) throw new Error('Cada imagen debe pesar menos de 8 MB.')
        const presign = await api.post('/api/v1/uploads/presign', { inmuebleId: propertyId, contentType: file.type })
        const upload = presign.data
        const response = await fetch(upload.uploadUrl, { method: 'PUT', body: file, headers: { 'Content-Type': file.type } })
        if (!response.ok) throw new Error('No se pudo subir la imagen a R2.')
        await api.post(`/api/v1/inmuebles/${propertyId}/imagenes`, {
          storageKey: upload.storageKey,
          ordenVisualizacion: order,
          esPortada: images.length === 0 && order === 1,
        })
        order += 1
      }
      await load()
    } catch (err) {
      setError(err.message)
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  async function setCover(image) {
    try {
      await api.patch(`/api/v1/inmuebles/${propertyId}/imagenes/${image.id}`, { esPortada: true })
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  async function move(image, direction) {
    const index = images.findIndex((item) => item.id === image.id)
    const other = images[index + direction]
    if (!other) return
    try {
      await api.patch(`/api/v1/inmuebles/${propertyId}/imagenes/${image.id}`, { ordenVisualizacion: other.ordenVisualizacion })
      await api.patch(`/api/v1/inmuebles/${propertyId}/imagenes/${other.id}`, { ordenVisualizacion: image.ordenVisualizacion })
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  async function remove(image) {
    if (!window.confirm('¿Eliminar esta imagen?')) return
    try {
      await api.delete(`/api/v1/inmuebles/${propertyId}/imagenes/${image.id}`)
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="admin-card">
      <div className="admin-card-title">
        <div>
          <h2>Imágenes</h2>
          <p>La primera imagen se usa como portada. Máximo 8 MB por archivo.</p>
        </div>
        <label className={`admin-btn admin-btn-outline ${uploading ? 'is-disabled' : ''}`}>
          {uploading ? 'Subiendo...' : '+ Subir imágenes'}
          <input ref={inputRef} type="file" accept={ACCEPTED.join(',')} multiple hidden disabled={uploading} onChange={(e) => upload(Array.from(e.target.files || []))} />
        </label>
      </div>
      {error && <div className="admin-alert admin-alert-error">{error}</div>}
      {images.length ? (
        <div className="admin-image-grid">
          {images.map((image, index) => (
            <figure key={image.id} className="admin-image-item">
              <img src={image.urlArchivo} alt="" />
              {image.esPortada && <span className="admin-cover-label">Portada</span>}
              <figcaption>
                <button type="button" onClick={() => move(image, -1)} disabled={index === 0} title="Mover antes">←</button>
                <button type="button" onClick={() => move(image, 1)} disabled={index === images.length - 1} title="Mover después">→</button>
                {!image.esPortada && <button type="button" onClick={() => setCover(image)}>Portada</button>}
                <button type="button" className="danger" onClick={() => remove(image)}>Eliminar</button>
              </figcaption>
            </figure>
          ))}
        </div>
      ) : <div className="admin-empty">Todavía no hay imágenes cargadas.</div>}
    </section>
  )
}
