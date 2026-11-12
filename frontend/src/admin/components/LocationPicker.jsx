import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { api } from '../../services/api'

const DEFAULT_CENTER = [-27.4514, -58.9867]
const DEFAULT_ZOOM = 13

const PIN_ICON = L.divIcon({
  className: 'location-pin',
  html: '<span></span>',
  iconSize: [26, 36],
  iconAnchor: [13, 36],
})

function parseCoords(latitud, longitud) {
  const lat = Number(latitud)
  const lng = Number(longitud)
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null
  if (lat === 0 && lng === 0) return null
  return [lat, lng]
}

export default function LocationPicker({
  latitud,
  longitud,
  calle,
  numero,
  barrio,
  ciudad,
  onChange,
}) {
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const markerRef = useRef(null)
  const onChangeRef = useRef(onChange)
  const [buscando, setBuscando] = useState(false)
  const [resultados, setResultados] = useState([])
  const [error, setError] = useState('')

  onChangeRef.current = onChange

  function ensureMarker(map, coords) {
    if (!markerRef.current) {
      markerRef.current = L.marker(coords, { draggable: true, icon: PIN_ICON }).addTo(map)
      markerRef.current.on('dragend', (event) => {
        const position = event.target.getLatLng()
        onChangeRef.current(position.lat.toFixed(6), position.lng.toFixed(6))
      })
    }
    return markerRef.current
  }

  function moveMarker(lat, lng, focus) {
    const map = mapRef.current
    if (!map) return
    const marker = ensureMarker(map, [lat, lng])
    marker.setLatLng([lat, lng])
    if (focus) map.flyTo([lat, lng], 17)
    onChangeRef.current(lat.toFixed(6), lng.toFixed(6))
  }

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return
    const initial = parseCoords(latitud, longitud)
    const map = L.map(containerRef.current, {
      center: initial ?? DEFAULT_CENTER,
      zoom: initial ? 16 : DEFAULT_ZOOM,
      scrollWheelZoom: true,
    })
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map)
    if (initial) {
      ensureMarker(map, initial)
    }
    map.on('click', (event) => {
      const { lat, lng } = event.latlng
      const marker = ensureMarker(map, [lat, lng])
      marker.setLatLng([lat, lng])
      onChangeRef.current(lat.toFixed(6), lng.toFixed(6))
    })
    mapRef.current = map
    const resize = setTimeout(() => map.invalidateSize(), 0)
    return () => {
      clearTimeout(resize)
      map.remove()
      mapRef.current = null
      markerRef.current = null
    }
    // El mapa se inicializa una sola vez; los cambios externos se sincronizan abajo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const map = mapRef.current
    const coords = parseCoords(latitud, longitud)
    if (!map || !coords) return
    const current = markerRef.current?.getLatLng()
    if (current && Math.abs(current.lat - coords[0]) < 1e-7 && Math.abs(current.lng - coords[1]) < 1e-7) {
      return
    }
    ensureMarker(map, coords).setLatLng(coords)
  }, [latitud, longitud])

  async function buscar() {
    const direccion = [calle, numero, barrio].filter((value) => value?.trim()).join(' ')
    if (!ciudad?.trim() || !direccion) {
      setError('Completá la ciudad y al menos la calle o el barrio antes de buscar.')
      return
    }
    setBuscando(true)
    setError('')
    setResultados([])
    try {
      const result = await api.post('/api/v1/ubicacion/geocodificar', {
        calle: calle?.trim() || '',
        numero: numero?.trim() || '',
        barrio: barrio?.trim() || '',
        ciudad: ciudad?.trim() || '',
      })
      const items = result.data || []
      setResultados(items)
      if (items.length === 0) {
        setError('No se encontraron resultados. Probá con otra dirección o marcá el punto en el mapa.')
      }
    } catch (err) {
      setError(err.message || 'No se pudo buscar la dirección.')
    } finally {
      setBuscando(false)
    }
  }

  function elegir(item) {
    moveMarker(Number(item.latitud), Number(item.longitud), true)
    setResultados([])
    setError('')
  }

  function limpiar() {
    if (markerRef.current) {
      markerRef.current.remove()
      markerRef.current = null
    }
    onChangeRef.current('', '')
  }

  const coords = parseCoords(latitud, longitud)

  return (
    <div className="location-picker">
      <div className="location-picker-actions">
        <button type="button" className="admin-btn admin-btn-outline" onClick={buscar} disabled={buscando}>
          {buscando ? 'Buscando...' : 'Buscar según dirección'}
        </button>
        {coords && (
          <button type="button" className="admin-btn admin-btn-outline" onClick={limpiar}>
            Quitar ubicación
          </button>
        )}
        <span className="location-coords">
          {coords ? `${coords[0].toFixed(6)}, ${coords[1].toFixed(6)}` : 'Sin coordenadas'}
        </span>
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}

      {resultados.length > 0 && (
        <ul className="location-results">
          {resultados.map((item, index) => (
            <li key={`${item.latitud}-${item.longitud}-${index}`}>
              <button type="button" onClick={() => elegir(item)}>
                {item.direccion}
                {item.tipo && <small>{item.tipo}</small>}
              </button>
            </li>
          ))}
        </ul>
      )}

      <div ref={containerRef} className="location-picker-map" />
      <p className="location-hint">
        Buscá la dirección o hacé clic en el mapa. Arrastrá el pin para ajustar la ubicación exacta.
      </p>
    </div>
  )
}
