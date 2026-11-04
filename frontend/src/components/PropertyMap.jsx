export default function PropertyMap({ latitud, longitud, titulo }) {
  const lat = Number(latitud)
  const lng = Number(longitud)
  const valido =
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180

  if (!valido) return null

  const embedUrl = `https://www.google.com/maps?q=${lat},${lng}&z=15&output=embed`
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`

  return (
    <div className="detalle-mapa">
      <iframe
        title={`Ubicación de ${titulo || 'la propiedad'}`}
        src={embedUrl}
        loading="lazy"
        allowFullScreen
        referrerPolicy="no-referrer-when-downgrade"
      />
      <a href={directionsUrl} target="_blank" rel="noreferrer" className="btn btn-outline">
        Cómo llegar
      </a>
    </div>
  )
}
