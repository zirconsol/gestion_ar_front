"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import {
  authAPI,
  setToken,
  removeToken,
  isAuthenticated,
  setPendingVerificationEmail,
  getPendingVerificationEmail,
  removePendingVerificationEmail,
  type User,
  type RegisterResponse,
} from "@/lib/auth"
import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"

type AuthContextType = {
  user: User | null
  isLoading: boolean
  pendingVerificationEmail: string | null
  login: (email: string, password: string) => Promise<void>
  register: (username: string, email: string, password: string) => Promise<RegisterResponse>
  verify: (email: string, verificationCode: string) => Promise<void>
  resendCode: (email: string) => Promise<void>
  logout: () => Promise<void>
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [pendingVerificationEmail, setPendingEmail] = useState<string | null>(null)
  const router = useRouter()
  const { toast } = useToast()

  // Check authentication status on mount
  useEffect(() => {
    const checkAuth = async () => {
      if (isAuthenticated()) {
        try {
          const profile = await authAPI.getProfile()
          setUser(profile)
        } catch (error) {
          console.error("Failed to get profile:", error)
          removeToken()
        }
      }

      // Check for pending verification
      const pendingEmail = getPendingVerificationEmail()
      if (pendingEmail) {
        setPendingEmail(pendingEmail)
      }

      setIsLoading(false)
    }

    checkAuth()
  }, [])

  const login = async (email: string, password: string) => {
    try {
      setIsLoading(true)
      const response = await authAPI.login({ email, password })
      setToken(response.token)
      setUser(response.user!)

      // Clear any pending verification
      removePendingVerificationEmail()
      setPendingEmail(null)

      toast({
        title: "Login successful",
        description: `Welcome back, ${response.user!.username}!`,
        variant: "success",
      })

      router.push("/dashboard")
    } catch (error) {
      toast({
        title: "Login failed",
        description: error instanceof Error ? error.message : "Invalid credentials",
        variant: "destructive",
      })
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const register = async (username: string, email: string, password: string) => {
    try {
      setIsLoading(true)
      const response = await authAPI.register({ username, email, password })

      // Store email for verification step
      setPendingVerificationEmail(email)
      setPendingEmail(email)

      toast({
        title: "Registration successful",
        description: "Please check your email for the verification code",
        variant: "success",
      })

      return response
    } catch (error) {
      toast({
        title: "Registration failed",
        description: error instanceof Error ? error.message : "Registration failed",
        variant: "destructive",
      })
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const verify = async (email: string, verificationCode: string) => {
    try {
      setIsLoading(true)
      await authAPI.verify({ email, verificationCode })

      // Clear pending verification
      removePendingVerificationEmail()
      setPendingEmail(null)

      toast({
        title: "Account verified successfully",
        description: "Please log in with your credentials",
        variant: "success",
      })

      // Redirect to login tab since we need the user to login after verification
      // (because your verify endpoint doesn't return a token)
    } catch (error) {
      if (error instanceof Error && error.message === "VERIFICATION_SUCCESS_LOGIN_REQUIRED") {
        // Clear pending verification
        removePendingVerificationEmail()
        setPendingEmail(null)

        toast({
          title: "Account verified successfully",
          description: "Please log in with your credentials",
          variant: "success",
        })
        return
      }

      toast({
        title: "Verification failed",
        description: error instanceof Error ? error.message : "Invalid verification code",
        variant: "destructive",
      })
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const resendCode = async (email: string) => {
    try {
      setIsLoading(true)
      await authAPI.resendCode(email)

      toast({
        title: "Code sent",
        description: "A new verification code has been sent to your email",
        variant: "success",
      })
    } catch (error) {
      toast({
        title: "Failed to resend code",
        description: error instanceof Error ? error.message : "Failed to resend verification code",
        variant: "destructive",
      })
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const logout = async () => {
    try {
      await authAPI.logout()
    } catch (error) {
      console.error("Logout error:", error)
    } finally {
      setUser(null)
      removeToken()
      setPendingEmail(null)
      toast({
        title: "Logged out",
        description: "You have been successfully logged out",
      })
      router.push("/")
    }
  }

  const value = {
    user,
    isLoading,
    pendingVerificationEmail,
    login,
    register,
    verify,
    resendCode,
    logout,
    isAuthenticated: !!user,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
