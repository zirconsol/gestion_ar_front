import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios'
import { ApiResponse } from '@/types/orders'
import { getApiUrl, API_CONFIG } from '@/config/api-config'

// Función para obtener la URL del API (con fallback a localStorage)
const getApiBaseUrl = () => {
  // Si estamos en el cliente, verificar localStorage primero
  if (typeof window !== 'undefined') {
    const savedUrl = localStorage.getItem('apiUrl')
    if (savedUrl) {
      return savedUrl
    }
  }
  
  // Si no hay URL guardada, usar la configuración por defecto
  return getApiUrl()
}

// Crear instancia de Axios
const apiClient: AxiosInstance = axios.create({
  baseURL: getApiBaseUrl(),
  timeout: API_CONFIG.TIMEOUT,
  headers: API_CONFIG.DEFAULT_HEADERS,
})

// Interceptor para requests
apiClient.interceptors.request.use(
  (config) => {
    // Agregar token de autenticación si existe
    const token = localStorage.getItem('authToken')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    
    // Log para desarrollo
    if (process.env.NODE_ENV === 'development') {
      console.log(`🚀 API Request: ${config.method?.toUpperCase()} ${config.url}`)
    }
    
    return config
  },
  (error) => {
    console.error('❌ Request Error:', error)
    return Promise.reject(error)
  }
)

// Interceptor para responses
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    // Log para desarrollo
    if (process.env.NODE_ENV === 'development') {
      console.log(`✅ API Response: ${response.status} ${response.config.url}`)
    }
    
    return response
  },
  (error) => {
    // Manejo centralizado de errores
    if (error.response) {
      const { status, data } = error.response
      
      switch (status) {
        case 401:
          // Token expirado o inválido
          localStorage.removeItem('authToken')
          window.location.href = '/login'
          break
        case 403:
          console.error('❌ Acceso denegado')
          break
        case 404:
          console.error('❌ Recurso no encontrado')
          break
        case 500:
          console.error('❌ Error interno del servidor')
          break
        default:
          console.error(`❌ Error ${status}:`, data?.message || 'Error desconocido')
      }
    } else if (error.request) {
      console.error('❌ Error de red:', error.message)
    } else {
      console.error('❌ Error:', error.message)
    }
    
    return Promise.reject(error)
  }
)

// Funciones helper para manejo de respuestas
export const handleApiResponse = <T>(response: AxiosResponse<ApiResponse<T>>): T => {
  return response.data.data
}

export const handleApiError = (error: any): string => {
  if (error.response?.data?.message) {
    return error.response.data.message
  }
  if (error.message) {
    return error.message
  }
  return 'Error desconocido'
}

export default apiClient
