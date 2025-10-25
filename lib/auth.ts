"use client"

// Get the base URL from environment variable or default to localhost
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"

// Types for authentication
export type User = {
  id: string
  email: string
  username: string
  name?: string
  role?: string
  isVerified?: boolean
  enabled?: boolean
}

export type LoginResponse = {
  token: string
  expirationTime: number
  user?: User
}

export type RegisterResponse = {
  message?: string
  user?: User
  // Spring Boot devuelve el User directamente
  id?: string
  email?: string
  username?: string
  isVerified?: boolean
  enabled?: boolean
}

export type VerifyResponse = {
  token: string
  user: User
}

export type AuthError = {
  message: string
  status: number
}

// Auth API functions
export const authAPI = {
  async register(userData: { username: string; email: string; password: string }): Promise<RegisterResponse> {
    try {
      // Add the enabled field as required by your API
      const requestData = {
        ...userData,
        enabled: true,
      }

      console.log("Sending registration request to:", `${API_BASE_URL}/auth/signup`)
      console.log("Request data:", requestData)

      const response = await fetch(`${API_BASE_URL}/auth/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestData),
      })

      console.log("Registration response status:", response.status)
      console.log("Registration response headers:", Object.fromEntries(response.headers.entries()))

      // Check if response is JSON
      const contentType = response.headers.get("content-type")
      if (!contentType || !contentType.includes("application/json")) {
        const textResponse = await response.text()
        console.error("Non-JSON response received:", textResponse)
        throw new Error(`Server returned non-JSON response. Status: ${response.status}`)
      }

      const data = await response.json()
      console.log("Registration response data:", data)

      if (!response.ok) {
        throw new Error(data.message || `Registration failed with status ${response.status}`)
      }

      // Tu backend devuelve el User directamente, así que lo adaptamos
      return {
        message: "Registration successful",
        user: {
          id: data.id,
          email: data.email,
          username: data.username,
          isVerified: data.isVerified || false,
          enabled: data.enabled || true,
        },
      }
    } catch (error) {
      console.error("Registration error:", error)
      if (error instanceof TypeError && error.message.includes("fetch")) {
        throw new Error("Network error: Unable to connect to server. Please check if the backend is running.")
      }
      throw error
    }
  },

  async login(credentials: { email: string; password: string }): Promise<LoginResponse> {
    try {
      console.log("Sending login request to:", `${API_BASE_URL}/auth/login`)
      console.log("Request data:", { email: credentials.email })

      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(credentials),
      })

      console.log("Login response status:", response.status)

      const contentType = response.headers.get("content-type")
      if (!contentType || !contentType.includes("application/json")) {
        const textResponse = await response.text()
        console.error("Non-JSON response received:", textResponse)
        throw new Error(`Server returned non-JSON response. Status: ${response.status}`)
      }

      const data = await response.json()
      console.log("Login response data:", data)

      if (!response.ok) {
        throw new Error(data.message || `Login failed with status ${response.status}`)
      }

      // Tu backend devuelve { token, expirationTime }, necesitamos extraer el user del token
      const user = extractUserFromToken(data.token)

      return {
        token: data.token,
        expirationTime: data.expirationTime,
        user,
      }
    } catch (error) {
      console.error("Login error:", error)
      if (error instanceof TypeError && error.message.includes("fetch")) {
        throw new Error("Network error: Unable to connect to server. Please check if the backend is running.")
      }
      throw error
    }
  },

  async verify(verificationData: { email: string; verificationCode: string }): Promise<VerifyResponse> {
    try {
      console.log("Sending verification request to:", `${API_BASE_URL}/auth/verify`)
      console.log("Request data:", { email: verificationData.email })

      const response = await fetch(`${API_BASE_URL}/auth/verify`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(verificationData),
      })

      console.log("Verification response status:", response.status)

      if (!response.ok) {
        const contentType = response.headers.get("content-type")
        if (contentType && contentType.includes("application/json")) {
          const errorData = await response.json()
          throw new Error(errorData.message || `Verification failed with status ${response.status}`)
        } else {
          const textResponse = await response.text()
          throw new Error(textResponse || `Verification failed with status ${response.status}`)
        }
      }

      // Tu endpoint de verify devuelve un ResponseEntity vacío en caso de éxito
      // Después de verificar, necesitamos hacer login para obtener el token
      console.log("Verification successful, now logging in...")

      // Necesitamos hacer login después de la verificación exitosa
      // Esto requiere que tengas la contraseña, pero como no la tienes aquí,
      // vamos a simular una respuesta exitosa y requerir que el usuario haga login manualmente
      throw new Error("VERIFICATION_SUCCESS_LOGIN_REQUIRED")
    } catch (error) {
      console.error("Verification error:", error)
      if (error instanceof TypeError && error.message.includes("fetch")) {
        throw new Error("Network error: Unable to connect to server. Please check if the backend is running.")
      }
      throw error
    }
  },

  async resendCode(email: string): Promise<{ message: string }> {
    try {
      console.log("Sending resend code request to:", `${API_BASE_URL}/auth/resend`)
      console.log("Request data:", { email })

      const response = await fetch(`${API_BASE_URL}/auth/resend?email=${encodeURIComponent(email)}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      })

      console.log("Resend code response status:", response.status)

      if (!response.ok) {
        const contentType = response.headers.get("content-type")
        if (contentType && contentType.includes("application/json")) {
          const errorData = await response.json()
          throw new Error(errorData.message || `Failed to resend code with status ${response.status}`)
        } else {
          const textResponse = await response.text()
          throw new Error(textResponse || `Failed to resend code with status ${response.status}`)
        }
      }

      // Tu endpoint devuelve un ResponseEntity vacío en caso de éxito
      return { message: "Verification code sent successfully" }
    } catch (error) {
      console.error("Resend code error:", error)
      if (error instanceof TypeError && error.message.includes("fetch")) {
        throw new Error("Network error: Unable to connect to server. Please check if the backend is running.")
      }
      throw error
    }
  },

  async logout(): Promise<void> {
    // Since there's no logout endpoint, we just remove the token locally
    removeToken()
  },

  async getProfile(): Promise<User> {
    const token = getToken()
    if (!token) {
      throw new Error("No token available")
    }

    // If there's no profile endpoint, we can decode the JWT token
    try {
      const user = extractUserFromToken(token)
      return user
    } catch {
      throw new Error("Invalid token")
    }
  },
}

// Helper function to extract user from JWT token
function extractUserFromToken(token: string): User {
  try {
    const payload = JSON.parse(atob(token.split(".")[1]))
    return {
      id: payload.sub || payload.id || payload.userId,
      email: payload.email,
      username: payload.username || payload.sub,
      name: payload.name || payload.username,
      role: payload.role,
      isVerified: payload.isVerified !== false, // Default to true if not specified
      enabled: payload.enabled !== false, // Default to true if not specified
    }
  } catch (error) {
    console.error("Error extracting user from token:", error)
    throw new Error("Invalid token format")
  }
}

// Token management
export const getToken = (): string | null => {
  if (typeof window === "undefined") return null
  return localStorage.getItem("auth_token")
}

export const setToken = (token: string): void => {
  if (typeof window === "undefined") return
  localStorage.setItem("auth_token", token)
}

export const removeToken = (): void => {
  if (typeof window === "undefined") return
  localStorage.removeItem("auth_token")
  localStorage.removeItem("pending_verification_email")
}

// Pending verification email management
export const setPendingVerificationEmail = (email: string): void => {
  if (typeof window === "undefined") return
  localStorage.setItem("pending_verification_email", email)
}

export const getPendingVerificationEmail = (): string | null => {
  if (typeof window === "undefined") return null
  return localStorage.getItem("pending_verification_email")
}

export const removePendingVerificationEmail = (): void => {
  if (typeof window === "undefined") return
  localStorage.removeItem("pending_verification_email")
}

// Check if user is authenticated
export const isAuthenticated = (): boolean => {
  const token = getToken()
  if (!token) return false

  try {
    // Basic JWT token validation (check if it's expired)
    const payload = JSON.parse(atob(token.split(".")[1]))
    const currentTime = Date.now() / 1000
    return payload.exp > currentTime
  } catch {
    return false
  }
}

// API request helper with authentication
export const authenticatedFetch = async (url: string, options: RequestInit = {}): Promise<Response> => {
  const token = getToken()

  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  }

  if (token) {
    headers["Authorization"] = `Bearer ${token}`
  }

  const response = await fetch(url, {
    ...options,
    headers,
  })

  // If token is expired, redirect to login
  if (response.status === 401 && token) {
    removeToken()
    window.location.href = "/"
    throw new Error("Authentication failed")
  }

  return response
}
