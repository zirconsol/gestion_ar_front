"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { AlertCircle, ArrowLeft, RefreshCw, CheckCircle2 } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useAuth } from "@/hooks/use-auth"

export function AuthForms() {
  const { login, register, verify, resendCode, isLoading, pendingVerificationEmail } = useAuth()
  const [activeTab, setActiveTab] = useState<string>(pendingVerificationEmail ? "register" : "login")
  const [error, setError] = useState("")
  const [showVerification, setShowVerification] = useState(!!pendingVerificationEmail)

  // Login form state
  const [loginEmail, setLoginEmail] = useState("")
  const [loginPassword, setLoginPassword] = useState("")
  const [rememberMe, setRememberMe] = useState(false)

  // Register form state
  const [registerUsername, setRegisterUsername] = useState("")
  const [registerEmail, setRegisterEmail] = useState(pendingVerificationEmail || "")
  const [registerPassword, setRegisterPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")

  // Verification form state
  const [verificationCode, setVerificationCode] = useState("")

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!loginEmail || !loginPassword) {
      setError("Please enter both email and password")
      return
    }

    try {
      await login(loginEmail, loginPassword)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed")
    }
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!registerUsername || !registerEmail || !registerPassword) {
      setError("Please fill in all fields")
      return
    }

    if (registerPassword !== confirmPassword) {
      setError("Passwords do not match")
      return
    }

    if (registerPassword.length < 8) {
      setError("Password must be at least 8 characters long")
      return
    }

    try {
      await register(registerUsername, registerEmail, registerPassword)
      setShowVerification(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed")
    }
  }

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!registerEmail || !verificationCode) {
      setError("Please enter the verification code")
      return
    }

    try {
      await verify(registerEmail, verificationCode)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed")
    }
  }

  const handleResendCode = async () => {
    if (!registerEmail) {
      setError("Please enter your email address")
      return
    }

    try {
      await resendCode(registerEmail)
      setError("") // Clear any previous errors
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to resend code")
    }
  }

  const resetForms = () => {
    setError("")
    setLoginEmail("")
    setLoginPassword("")
    setRegisterUsername("")
    setRegisterEmail("")
    setRegisterPassword("")
    setConfirmPassword("")
    setVerificationCode("")
    setShowVerification(false)
  }

  const backToRegister = () => {
    setShowVerification(false)
    setVerificationCode("")
    setError("")
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">PVC Production Manager</CardTitle>
        <CardDescription>Access your production management system</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs
          value={activeTab}
          onValueChange={(value) => {
            setActiveTab(value)
            resetForms()
          }}
        >
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="login">Login</TabsTrigger>
            <TabsTrigger value="register">Register</TabsTrigger>
          </TabsList>

          {error && (
            <Alert variant="destructive" className="mt-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <TabsContent value="login" className="space-y-4 mt-4">
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="loginEmail">Email</Label>
                <Input
                  id="loginEmail"
                  type="email"
                  placeholder="Enter your email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="loginPassword">Password</Label>
                <Input
                  id="loginPassword"
                  type="password"
                  placeholder="Enter your password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  required
                />
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="remember"
                  checked={rememberMe}
                  onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                />
                <Label htmlFor="remember" className="text-sm font-normal">
                  Remember me
                </Label>
              </div>

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? "Logging in..." : "Login"}
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="register" className="space-y-4 mt-4">
            {!showVerification ? (
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="registerUsername">Username</Label>
                  <Input
                    id="registerUsername"
                    type="text"
                    placeholder="Choose a username"
                    value={registerUsername}
                    onChange={(e) => setRegisterUsername(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="registerEmail">Email</Label>
                  <Input
                    id="registerEmail"
                    type="email"
                    placeholder="Enter your email"
                    value={registerEmail}
                    onChange={(e) => setRegisterEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="registerPassword">Password</Label>
                  <Input
                    id="registerPassword"
                    type="password"
                    placeholder="Create a password (min 8 characters)"
                    value={registerPassword}
                    onChange={(e) => setRegisterPassword(e.target.value)}
                    required
                    minLength={8}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm Password</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="Confirm your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>

                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? "Creating account..." : "Create Account"}
                </Button>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="text-center mb-4">
                  <div className="flex items-center justify-center mb-3">
                    <div className="bg-green-100 p-3 rounded-full">
                      <CheckCircle2 className="h-8 w-8 text-green-600" />
                    </div>
                  </div>
                  <h3 className="text-lg font-medium">Account Created!</h3>
                  <p className="text-sm text-muted-foreground">We've sent a verification code to your email address</p>
                </div>

                {/* Grayed out registration fields */}
                <div className="space-y-3 opacity-50 pointer-events-none">
                  <div className="space-y-2">
                    <Label>Username</Label>
                    <Input value={registerUsername} disabled />
                  </div>
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input value={registerEmail} disabled />
                  </div>
                  <div className="space-y-2">
                    <Label>Password</Label>
                    <Input type="password" value="••••••••" disabled />
                  </div>
                </div>

                {/* Verification section */}
                <div className="border-t pt-4">
                  <form onSubmit={handleVerify} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="verificationCode">Verification Code</Label>
                      <Input
                        id="verificationCode"
                        type="text"
                        placeholder="Enter 6-digit code"
                        value={verificationCode}
                        onChange={(e) => setVerificationCode(e.target.value)}
                        required
                        maxLength={6}
                        className="text-center text-lg tracking-widest"
                      />
                    </div>

                    <Button type="submit" className="w-full" disabled={isLoading}>
                      {isLoading ? "Verifying..." : "Verify Account"}
                    </Button>

                    <div className="flex flex-col gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleResendCode}
                        disabled={isLoading}
                        className="w-full"
                      >
                        <RefreshCw className="mr-2 h-4 w-4" />
                        Resend Code
                      </Button>

                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={backToRegister}
                        className="text-muted-foreground"
                      >
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Edit Registration Info
                      </Button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
