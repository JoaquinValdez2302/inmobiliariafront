import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import SearchBar from '../components/SearchBar'
import PropertyCard from '../components/PropertyCard'
import { inmueblesService } from '../services/api'
import { operacionApi, tipoApi } from '../services/mappers'
import { nombreOperacion, nombreTipo } from '../data/propiedades'

const PAGE_SIZE = 9

export default function Propiedades() {
  const [params, setParams] = useSearchParams()
  const [orden, setOrden] = useState('')
  const [propiedadesAPI, setPropiedadesAPI] = useState([])
  const [meta, setMeta] = useState({ page: 1, total: 0, totalPages: 0 })
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)

  const filtros = Object.fromEntries(params)
  const queryString = params.toString()

  useEffect(() => {
    async function cargarPropiedades() {
      try {
        setCargando(true)
        setError(null)

        const queryParams = { page: Number(filtros.page) || 1, pageSize: PAGE_SIZE }
        if (filtros.q) queryParams.q = filtros.q
        if (filtros.operacion) queryParams.tipoOperacion = operacionApi(filtros.operacion)
        if (filtros.tipo) queryParams.tipoInmueble = tipoApi(filtros.tipo)
        if (filtros.dormitorios) queryParams.cantHabitacionesMin = filtros.dormitorios

        const { data, meta: respuestaMeta } = await inmueblesService.listar(queryParams)
        setPropiedadesAPI(data)
        setMeta(respuestaMeta)
      } catch (err) {
        console.error('Error cargando propiedades desde la API:', err)
        setError(err.message || 'Error al conectar con el servidor')
      } finally {
        setCargando(false)
      }
    }

    cargarPropiedades()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryString])

  const resultados = useMemo(() => {
    const lista = [...propiedadesAPI]

    if (orden === 'menor') {
      lista.sort((a, b) => (a.precio || 0) - (b.precio || 0))
    } else if (orden === 'mayor') {
      lista.sort((a, b) => (b.precio || 0) - (a.precio || 0))
    } else if (orden === 'superficie') {
      lista.sort((a, b) => (b.superficieTotal || 0) - (a.superficieTotal || 0))
    }

    return lista
  }, [propiedadesAPI, orden])

  const cambiarPagina = (pagina) => {
    const siguiente = new URLSearchParams(params)
    if (pagina <= 1) {
      siguiente.delete('page')
    } else {
      siguiente.set('page', String(pagina))
    }
    setParams(siguiente)
    window.scrollTo(0, 0)
  }

  const titulo = [
    filtros.tipo ? nombreTipo(filtros.tipo) : 'Propiedades',
    filtros.operacion ? `en ${nombreOperacion(filtros.operacion).toLowerCase()}` : '',
  ].join(' ')

  return (
    <>
      <section className="page-header">
        <div className="container">
          <h1>{titulo}</h1>
          <SearchBar key={queryString} inicial={filtros} />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="results-bar">
            <span>
              {meta.total} resultado{meta.total !== 1 && 's'}
            </span>
            <select value={orden} onChange={(e) => setOrden(e.target.value)}>
              <option value="">Ordenar por</option>
              <option value="menor">Menor precio</option>
              <option value="mayor">Mayor precio</option>
              <option value="superficie">Mayor superficie</option>
            </select>
          </div>

          {cargando && <p className="empty">Cargando propiedades desde el servidor...</p>}

          {error && (
            <div style={{ color: '#dc2626', textAlign: 'center', padding: '2rem' }}>
              <p>
                <strong>Error de conexión con la API:</strong> {error}
              </p>
              <small>Verifica la variable VITE_API_URL y la configuración de CORS en el servidor.</small>
            </div>
          )}

          {!cargando && !error && (
            resultados.length ? (
              <>
                <div className="cards-grid">
                  {resultados.map((p) => (
                    <PropertyCard key={p.id} propiedad={p} />
                  ))}
                </div>

                {meta.totalPages > 1 && (
                  <div className="paginacion">
                    <button
                      className="btn btn-outline"
                      disabled={meta.page <= 1}
                      onClick={() => cambiarPagina(meta.page - 1)}
                    >
                      Anterior
                    </button>
                    <span>
                      Página {meta.page} de {meta.totalPages}
                    </span>
                    <button
                      className="btn btn-outline"
                      disabled={meta.page >= meta.totalPages}
                      onClick={() => cambiarPagina(meta.page + 1)}
                    >
                      Siguiente
                    </button>
                  </div>
                )}
              </>
            ) : (
              <p className="empty">No encontramos propiedades con esos filtros. Probá con otra búsqueda.</p>
            )
          )}
        </div>
      </section>
    </>
  )
}
