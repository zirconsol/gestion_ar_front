"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { ChevronDown, Bug, Server, Wifi, Copy, AlertTriangle } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"

export function DebugPanel() {
  const [isOpen, setIsOpen] = useState(false)
  const [testResults, setTestResults] = useState<{
    backend: "unknown" | "online" | "offline"
    endpoints: Record<string, "unknown" | "success" | "error">
    corsIssue: boolean
  }>({
    backend: "unknown",
    endpoints: {},
    corsIssue: false,
  })

  const testBackendConnection = async () => {
    const endpoints = [
      `${API_BASE_URL}/auth/signup`,
      `${API_BASE_URL}/auth/login`,
      `${API_BASE_URL}/auth/verify`,
      `${API_BASE_URL}/auth/resend`,
    ]

    const results: Record<string, "unknown" | "success" | "error"> = {}
    let backendStatus: "online" | "offline" = "offline"
    let corsIssue = false

    for (const endpoint of endpoints) {
      try {
        // Test with OPTIONS request to avoid CORS issues
        const response = await fetch(endpoint, {
          method: "OPTIONS",
        })

        results[endpoint] = response.status < 500 ? "success" : "error"
        if (response.status < 500) backendStatus = "online"
      } catch (error) {
        console.error(`Error testing ${endpoint}:`, error)
        results[endpoint] = "error"

        // Check if it's a CORS error
        if (error instanceof TypeError && error.message.includes("fetch")) {
          corsIssue = true
        }
      }
    }

    setTestResults({
      backend: backendStatus,
      endpoints: results,
      corsIssue,
    })
  }

  const testCorsSpecifically = async () => {
    console.log("=== CORS DIAGNOSTIC TEST ===")
    console.log("API_BASE_URL:", API_BASE_URL)

    try {
      console.log("Testing CORS with simple GET request...")
      const response = await fetch(API_BASE_URL, {
        method: "GET",
        mode: "cors", // Explicitly request CORS
      })

      console.log("GET Response Status:", response.status)
      console.log("GET Response Headers:", Object.fromEntries(response.headers.entries()))
    } catch (error) {
      console.error("CORS GET Error:", error)
      if (error instanceof Error) {
      console.error("Error name:", error.name)
      console.error("Error message:", error.message)
      }
    }

    try {
      console.log("Testing CORS with OPTIONS preflight...")
      const response = await fetch(`${API_BASE_URL}/auth/signup`, {
        method: "OPTIONS",
        headers: {
          "Access-Control-Request-Method": "POST",
          "Access-Control-Request-Headers": "Content-Type",
        },
      })

      console.log("OPTIONS Response Status:", response.status)
      console.log("CORS Headers:", {
        "Access-Control-Allow-Origin": response.headers.get("Access-Control-Allow-Origin"),
        "Access-Control-Allow-Methods": response.headers.get("Access-Control-Allow-Methods"),
        "Access-Control-Allow-Headers": response.headers.get("Access-Control-Allow-Headers"),
        "Access-Control-Allow-Credentials": response.headers.get("Access-Control-Allow-Credentials"),
      })
    } catch (error) {
      console.error("CORS OPTIONS Error:", error)
    }

    try {
      console.log("Testing actual POST request...")
      const response = await fetch(`${API_BASE_URL}/auth/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: "testuser",
          email: "test@example.com",
          password: "testpassword123",
          enabled: true,
        }),
      })

      console.log("POST Response Status:", response.status)
      console.log("POST Response Headers:", Object.fromEntries(response.headers.entries()))

      const responseText = await response.text()
      console.log("POST Response Body:", responseText)
    } catch (error) {
      console.error("POST Request Error:", error)
      console.error("This is likely a CORS issue!")
    }
  }

  const copyApiUrl = () => {
    navigator.clipboard.writeText(API_BASE_URL)
  }

  const copyBackendCorsConfig = () => {
    const corsConfig = `
// Para Spring Boot, agrega esto a tu configuración:
@CrossOrigin(origins = "http://localhost:3000")
// O en application.properties:
cors.allowed-origins=http://localhost:3000
cors.allowed-methods=GET,POST,PUT,DELETE,OPTIONS
cors.allowed-headers=Content-Type,Authorization
cors.allow-credentials=true

// Para Express.js:
app.use(cors({
  origin: 'http://localhost:3000',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));
`
    navigator.clipboard.writeText(corsConfig)
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger asChild>
          <Button variant="outline" size="sm" className="gap-2">
            <Bug className="h-4 w-4" />
            Debug
            <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`} />
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="mt-2">
          <Card className="w-96">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Debug Panel</CardTitle>
              <CardDescription className="text-xs">Test backend connectivity</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {testResults.corsIssue && (
                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription className="text-xs">
                    CORS issue detected! Backend is running but not allowing browser requests.
                  </AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">API Base URL:</span>
                  <Button variant="ghost" size="sm" onClick={copyApiUrl} className="h-6 px-2">
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
                <div className="text-xs font-mono bg-muted p-2 rounded break-all">{API_BASE_URL}</div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm">Backend Status:</span>
                <Badge
                  variant={
                    testResults.backend === "online"
                      ? "default"
                      : testResults.backend === "offline"
                        ? "destructive"
                        : "secondary"
                  }
                >
                  {testResults.backend === "online" && <Wifi className="h-3 w-3 mr-1" />}
                  {testResults.backend === "offline" && <Server className="h-3 w-3 mr-1" />}
                  {testResults.backend}
                </Badge>
              </div>

              <div className="space-y-2">
                <Button size="sm" onClick={testBackendConnection} className="w-full">
                  Test Endpoints
                </Button>
                <Button size="sm" variant="outline" onClick={testCorsSpecifically} className="w-full">
                  Diagnose CORS
                </Button>
                <Button size="sm" variant="secondary" onClick={copyBackendCorsConfig} className="w-full">
                  Copy CORS Config
                </Button>
              </div>

              {Object.keys(testResults.endpoints).length > 0 && (
                <div className="space-y-1">
                  <div className="text-xs font-medium">Endpoints:</div>
                  {Object.entries(testResults.endpoints).map(([endpoint, status]) => (
                    <div key={endpoint} className="flex items-center justify-between text-xs">
                      <span className="truncate">{endpoint.split("/").pop()}</span>
                      <Badge
                        variant={status === "success" ? "default" : status === "error" ? "destructive" : "secondary"}
                        className="text-xs"
                      >
                        {status}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}

              <div className="text-xs text-muted-foreground">Check browser console for detailed logs</div>
            </CardContent>
          </Card>
        </CollapsibleContent>
      </Collapsible>
    </div>
  )
}
