import empresa from './empresa.json'

// Datos de la empresa editables en src/data/empresa.json.
export const EMPRESA = empresa

export const TIPOS = [
  { id: 'casa', nombre: 'Casas', icono: '🏠' },
  { id: 'departamento', nombre: 'Departamentos', icono: '🏢' },
  { id: 'terreno', nombre: 'Terrenos', icono: '🌳' },
  { id: 'local', nombre: 'Locales', icono: '🏪' },
  { id: 'galpon', nombre: 'Galpones', icono: '🏭' },
  { id: 'campo', nombre: 'Campos', icono: '🌾' },
]

export const OPERACIONES = [
  { id: 'venta', nombre: 'Venta' },
  { id: 'alquiler', nombre: 'Alquiler' },
  { id: 'temporario', nombre: 'Alquiler temporario' },
]

export const formatearPrecio = (precio, moneda) => {
  if (precio === null || precio === undefined || Number.isNaN(Number(precio))) {
    return 'Consultar precio'
  }
  const esDolar = moneda === 'USD' || moneda === 'Dólares'
  return `${esDolar ? 'USD' : '$'} ${Number(precio).toLocaleString('es-AR')}`
}

export const nombreOperacion = (id) => OPERACIONES.find((o) => o.id === id)?.nombre ?? id
export const nombreTipo = (id) => TIPOS.find((t) => t.id === id)?.nombre ?? id
