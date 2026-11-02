export const TIPO_TO_API = {
  casa: 'Casa',
  departamento: 'Departamento',
  terreno: 'Terreno',
  local: 'Local Comercial',
  galpon: 'Galpón',
  campo: 'Campo',
}

export const OPERACION_TO_API = {
  venta: 'Venta',
  alquiler: 'Alquiler',
  temporario: 'Alquiler Temporario',
}

export const tipoApi = (id) => TIPO_TO_API[id] ?? id
export const operacionApi = (id) => OPERACION_TO_API[id] ?? id
