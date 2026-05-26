const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

// Helper para hacer requests con o sin token
const fetchApi = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token')
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  }
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers
  })

  const data = await response.json()
  if (!response.ok) {
    throw new Error(data.error || 'Ocurrió un error en la petición')
  }

  return data
}

export const api = {
  /**
   * Registra un nuevo usuario
   * Mapea a la tabla: usuario
   */
  registerUsuario: async (userData) => {
    return await fetchApi('/usuarios/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    })
  },

  /**
   * Inicia sesión
   */
  loginUsuario: async (credentials) => {
    return await fetchApi('/usuarios/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    })
  },

  /**
   * Actualiza el perfil del usuario actual
   */
  updateUsuario: async (userData) => {
    return await fetchApi('/usuarios/me', {
      method: 'PUT',
      body: JSON.stringify(userData)
    })
  },

  /**
   * Elimina la cuenta del usuario actual
   */
  deleteUsuario: async () => {
    return await fetchApi('/usuarios/me', {
      method: 'DELETE'
    })
  },

  /**
   * Envía una imagen para escanear los datos del recibo
   */
  uploadRecibo: async (file) => {
    const token = localStorage.getItem('token')
    const formData = new FormData()
    formData.append('file', file)

    const response = await fetch(`${API_URL}/optimizacion/ocr`, {
      method: 'POST',
      headers: {
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      },
      body: formData
    })

    const data = await response.json()
    if (!response.ok) {
      throw new Error(data.error || 'Error procesando la imagen')
    }
    return data
  },

  /**
   * Obtiene las categorías del catálogo
   */
  getCategorias: async () => {
    return await fetchApi('/catalogo/categorias', { method: 'GET' })
  },

  /**
   * Obtiene los electrodomésticos filtrados por categoría
   */
  getElectrodomesticosPorCategoria: async (categoriaId) => {
    return await fetchApi(`/catalogo/electrodomesticos/${categoriaId}`, { method: 'GET' })
  },

  /**
   * Crea un electrodoméstico personalizado
   */
  crearElectrodomesticoPersonalizado: async (electroData) => {
    return await fetchApi('/catalogo/electrodomestico_personalizado', {
      method: 'POST',
      body: JSON.stringify(electroData)
    })
  },

  /**
   * Envía los datos para optimizar
   * Crea registros en sesion_optimizacion y electrodomestico_usuario
   * Y retorna resultado_optimizacion
   */
  submitOptimizacion: async (sessionData, electrodomesticos) => {
    return await fetchApi('/optimizacion/', {
      method: 'POST',
      body: JSON.stringify({ sessionData, electrodomesticos })
    })
  },

  /**
   * Obtiene el historial de sesiones de optimización
   * Mapea a la tabla: sesion_optimizacion
   */
  getHistorial: async () => {
    return await fetchApi('/optimizacion/historial', {
      method: 'GET'
    })
  },

  /**
   * Obtiene los resultados de una optimización específica
   */
  getOptimizacionById: async (sesionId) => {
    return await fetchApi(`/optimizacion/${sesionId}`, { method: 'GET' })
  },

  /**
   * Elimina una sesión de optimización
   */
  deleteOptimizacionById: async (sesionId) => {
    return await fetchApi(`/optimizacion/${sesionId}`, { method: 'DELETE' })
  }
}
