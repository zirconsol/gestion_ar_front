// Configuración de la API
// Cambia esta IP por la IP de la computadora donde está corriendo el backend

export const API_CONFIG = {
  // IP del backend (cambia por la IP correcta de tu red)
  BASE_URL: process.env.NEXT_PUBLIC_API_URL || 'http://192.168.1.100:8080',
  
  // Configuraciones adicionales
  TIMEOUT: 10000,
  
  // Headers por defecto
  DEFAULT_HEADERS: {
    'Content-Type': 'application/json',
  }
}

// URLs comunes para diferentes configuraciones
export const COMMON_API_URLS = {
  // Si el backend está en la misma computadora
  LOCALHOST: 'http://localhost:8080',
  
  // Si el backend está en otra computadora en la red local
  // Cambia estas IPs por las correctas de tu red
  NETWORK_1: 'http://192.168.1.100:8080',
  NETWORK_2: 'http://192.168.1.50:8080',
  NETWORK_3: 'http://10.0.0.100:8080',
  
  // Si el backend está en un servidor remoto
  REMOTE: 'https://tu-servidor.com/api',
}

// Función para obtener la URL correcta según el entorno
export const getApiUrl = () => {
  // Si hay una variable de entorno, usarla
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL
  }
  
  // Si no, usar la configuración por defecto
  return API_CONFIG.BASE_URL
}
