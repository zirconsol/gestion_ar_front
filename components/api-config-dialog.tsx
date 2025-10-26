"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Settings, Wifi, WifiOff, CheckCircle, XCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { COMMON_API_URLS } from "@/config/api-config"

type ApiConfigDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ApiConfigDialog({ open, onOpenChange }: ApiConfigDialogProps) {
  const [apiUrl, setApiUrl] = useState("")
  const [isTesting, setIsTesting] = useState(false)
  const [connectionStatus, setConnectionStatus] = useState<'unknown' | 'connected' | 'error'>('unknown')
  const { toast } = useToast()

  useEffect(() => {
    if (open) {
      // Cargar la URL actual desde localStorage o usar la por defecto
      const currentUrl = localStorage.getItem('apiUrl') || process.env.NEXT_PUBLIC_API_URL || 'http://192.168.1.100:8080'
      setApiUrl(currentUrl)
    }
  }, [open])

  const testConnection = async () => {
    if (!apiUrl) return

    setIsTesting(true)
    setConnectionStatus('unknown')

    try {
      const response = await fetch(`${apiUrl}/auth/orders`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        // Timeout de 5 segundos
        signal: AbortSignal.timeout(5000)
      })

      if (response.ok) {
        setConnectionStatus('connected')
        toast({
          title: "Conexión exitosa",
          description: "El backend está respondiendo correctamente",
          variant: "success",
        })
      } else {
        setConnectionStatus('error')
        toast({
          title: "Error de conexión",
          description: `El backend respondió con código ${response.status}`,
          variant: "destructive",
        })
      }
    } catch (error) {
      setConnectionStatus('error')
      toast({
        title: "Error de conexión",
        description: "No se pudo conectar al backend. Verifica la IP y que esté corriendo.",
        variant: "destructive",
      })
    } finally {
      setIsTesting(false)
    }
  }

  const saveConfiguration = () => {
    if (!apiUrl) {
      toast({
        title: "Error",
        description: "Por favor ingresa una URL válida",
        variant: "destructive",
      })
      return
    }

    // Guardar en localStorage
    localStorage.setItem('apiUrl', apiUrl)
    
    // Recargar la página para aplicar los cambios
    window.location.reload()
    
    toast({
      title: "Configuración guardada",
      description: "La URL del backend ha sido actualizada",
    })
    
    onOpenChange(false)
  }

  const getStatusIcon = () => {
    switch (connectionStatus) {
      case 'connected':
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case 'error':
        return <XCircle className="h-4 w-4 text-red-600" />
      default:
        return <Wifi className="h-4 w-4 text-gray-400" />
    }
  }

  const getStatusText = () => {
    switch (connectionStatus) {
      case 'connected':
        return "Conectado"
      case 'error':
        return "Error de conexión"
      default:
        return "Sin probar"
    }
  }

  const getStatusColor = () => {
    switch (connectionStatus) {
      case 'connected':
        return "bg-green-100 text-green-800"
      case 'error':
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Configuración del Backend
          </DialogTitle>
          <DialogDescription>
            Configura la dirección IP del servidor backend donde está corriendo la API
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* URL del backend */}
          <div className="space-y-2">
            <Label htmlFor="apiUrl">URL del Backend</Label>
            <div className="flex gap-2">
              <Input
                id="apiUrl"
                value={apiUrl}
                onChange={(e) => setApiUrl(e.target.value)}
                placeholder="http://192.168.1.100:8080"
                className="flex-1"
              />
              <Button
                onClick={testConnection}
                disabled={isTesting || !apiUrl}
                variant="outline"
              >
                {isTesting ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                ) : (
                  <Wifi className="h-4 w-4" />
                )}
                {isTesting ? 'Probando...' : 'Probar'}
              </Button>
            </div>
            
            {/* Estado de la conexión */}
            <div className="flex items-center gap-2">
              {getStatusIcon()}
              <Badge className={getStatusColor()}>
                {getStatusText()}
              </Badge>
            </div>
          </div>

          {/* URLs comunes */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">URLs Comunes</CardTitle>
              <CardDescription>
                Haz clic en una URL para usarla
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="grid grid-cols-1 gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setApiUrl(COMMON_API_URLS.LOCALHOST)}
                  className="justify-start"
                >
                  <Wifi className="h-4 w-4 mr-2" />
                  Localhost: {COMMON_API_URLS.LOCALHOST}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setApiUrl(COMMON_API_URLS.NETWORK_1)}
                  className="justify-start"
                >
                  <Wifi className="h-4 w-4 mr-2" />
                  Red Local 1: {COMMON_API_URLS.NETWORK_1}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setApiUrl(COMMON_API_URLS.NETWORK_2)}
                  className="justify-start"
                >
                  <Wifi className="h-4 w-4 mr-2" />
                  Red Local 2: {COMMON_API_URLS.NETWORK_2}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setApiUrl(COMMON_API_URLS.NETWORK_3)}
                  className="justify-start"
                >
                  <Wifi className="h-4 w-4 mr-2" />
                  Red Local 3: {COMMON_API_URLS.NETWORK_3}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Instrucciones */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Instrucciones</CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-2">
              <p>1. <strong>Encuentra la IP del backend:</strong> En la computadora donde corre el backend, ejecuta:</p>
              <code className="block bg-muted p-2 rounded text-xs">
                ipconfig (Windows) o ifconfig (Mac/Linux)
              </code>
              <p>2. <strong>Usa el formato correcto:</strong> http://IP:PUERTO (ej: http://192.168.1.100:8080)</p>
              <p>3. <strong>Prueba la conexión</strong> antes de guardar</p>
              <p>4. <strong>Guarda la configuración</strong> para aplicar los cambios</p>
            </CardContent>
          </Card>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={saveConfiguration} disabled={!apiUrl}>
            Guardar Configuración
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
