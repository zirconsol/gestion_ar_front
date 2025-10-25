"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Package, Download, BarChart3, PieChart, LineChart } from "lucide-react"
import Link from "next/link"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useState, useEffect } from "react"
import { ThemeToggle } from "@/components/theme-toggle"

export default function ReportsPage() {
  const [timePeriod, setTimePeriod] = useState("30")
  const [selectedClient, setSelectedClient] = useState<any | null>(null)

  // Function to get the appropriate label based on selected time period
  const getTimePeriodLabel = () => {
    return `Last ${timePeriod} days`
  }

  return (
    <div className="flex min-h-screen w-full flex-col">
      <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6">
        <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
          <Package className="h-6 w-6" />
          <span>PVC Production Manager</span>
        </Link>
        <nav className="ml-auto flex gap-2 items-center">
          <Button variant="outline" size="sm" asChild>
            <Link href="/inventory">Inventory</Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href="/production">Production</Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href="/tasks">Tasks</Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href="/reports" className="font-bold">
              Reports
            </Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href="/">Logout</Link>
          </Button>
          <ThemeToggle />
        </nav>
      </header>
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Reports & Analytics</h1>
          <div className="flex gap-2">
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Time Period:</span>
              <Select value={timePeriod} onValueChange={setTimePeriod}>
                <SelectTrigger className="w-[130px]">
                  <SelectValue placeholder="Select period" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">Last 7 days</SelectItem>
                  <SelectItem value="14">Last 14 days</SelectItem>
                  <SelectItem value="30">Last 30 days</SelectItem>
                  <SelectItem value="60">Last 60 days</SelectItem>
                  <SelectItem value="90">Last 90 days</SelectItem>
                  <SelectItem value="120">Last 120 days</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button variant="outline" size="sm">
              <Download className="mr-2 h-4 w-4" />
              Export Reports
            </Button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Total Production</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">156 units</div>
              <p className="text-xs text-muted-foreground">{getTimePeriodLabel()}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Material Usage</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">1,240 meters</div>
              <p className="text-xs text-muted-foreground">PVC profiles used ({getTimePeriodLabel()})</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Efficiency Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">92%</div>
              <p className="text-xs text-muted-foreground">+3% from previous period</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="production">
          <TabsList>
            <TabsTrigger value="production">Production</TabsTrigger>
            <TabsTrigger value="inventory">Inventory</TabsTrigger>
            <TabsTrigger value="efficiency">Efficiency</TabsTrigger>
            <TabsTrigger value="costs">Costs</TabsTrigger>
            <TabsTrigger value="clients">Clients</TabsTrigger>
          </TabsList>
          <TabsContent value="production" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Production by Type</CardTitle>
                  <CardDescription>Distribution of production by product type</CardDescription>
                </CardHeader>
                <CardContent className="h-[300px] flex items-center justify-center">
                  <div className="flex items-center justify-center flex-col">
                    <PieChart className="h-16 w-16 text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">Production distribution chart would go here</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Production Trends</CardTitle>
                  <CardDescription>Monthly production trends</CardDescription>
                </CardHeader>
                <CardContent className="h-[300px] flex items-center justify-center">
                  <div className="flex items-center justify-center flex-col">
                    <LineChart className="h-16 w-16 text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">Production trends chart would go here</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
          <TabsContent value="inventory" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Inventory Usage</CardTitle>
                <CardDescription>Analysis of inventory usage and turnover</CardDescription>
              </CardHeader>
              <CardContent className="h-[400px] flex items-center justify-center">
                <div className="flex items-center justify-center flex-col">
                  <BarChart3 className="h-16 w-16 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">Inventory usage charts would go here</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="efficiency" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Production Efficiency</CardTitle>
                <CardDescription>Analysis of production efficiency and bottlenecks</CardDescription>
              </CardHeader>
              <CardContent className="h-[400px] flex items-center justify-center">
                <div className="flex items-center justify-center flex-col">
                  <LineChart className="h-16 w-16 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">Efficiency metrics would go here</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="costs" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Cost Analysis</CardTitle>
                <CardDescription>Analysis of production costs and material usage</CardDescription>
              </CardHeader>
              <CardContent className="h-[400px] flex items-center justify-center">
                <div className="flex items-center justify-center flex-col">
                  <BarChart3 className="h-16 w-16 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">Cost analysis charts would go here</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="clients" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Clients</CardTitle>
                <CardDescription>Lista completa de clientes registrados</CardDescription>
              </CardHeader>
              <CardContent>
                {selectedClient ? (
                  <ClientOrdersSection client={selectedClient} onBack={() => setSelectedClient(null)} />
                ) : (
                  <ClientsList onViewOrders={setSelectedClient} />
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}

// Nuevo componente para mostrar la lista de clientes
function ClientsList({ onViewOrders }: { onViewOrders: (client: any) => void }) {
  const [clients, setClients] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    fetch("http://localhost:8080/auth/customers")
      .then(res => {
        if (!res.ok) throw new Error("Error al obtener clientes")
        return res.json()
      })
      .then(data => {
        setClients(data)
        setLoading(false)
      })
      .catch(err => {
        setError(err.message)
        setLoading(false)
      })
  }, [])

  if (loading) return <div className="p-4">Cargando clientes...</div>
  if (error) return <div className="p-4 text-red-500">{error}</div>
  if (!clients.length) return <div className="p-4">No hay clientes registrados.</div>

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full border text-sm">
        <thead>
          <tr className="bg-muted">
            <th className="px-3 py-2 text-left">Nombre</th>
            <th className="px-3 py-2 text-left">Email</th>
            <th className="px-3 py-2 text-left">Teléfono</th>
            <th className="px-3 py-2 text-left">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {clients.map((c: any) => (
            <tr key={c.id} className="border-b">
              <td className="px-3 py-2">{c.name || c.nombre}</td>
              <td className="px-3 py-2">{c.email}</td>
              <td className="px-3 py-2">{c.phone || c.telefono}</td>
              <td className="px-3 py-2">
                <button
                  className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-xs"
                  onClick={() => onViewOrders(c)}
                >
                  Ver Órdenes
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// Componente para mostrar las órdenes de un cliente (mock)
function ClientOrdersSection({ client, onBack }: { client: any, onBack: () => void }) {
  // Mocks de órdenes
  const mockOrders = [
    {
      id: "ORD-001",
      date: "2024-06-01",
      type: "Puerta",
      perfileria: "A30",
      status: "Completada",
      total: 2,
    },
    {
      id: "ORD-002",
      date: "2024-06-10",
      type: "Ventana",
      perfileria: "Modena",
      status: "En Proceso",
      total: 4,
    },
    {
      id: "ORD-003",
      date: "2024-05-20",
      type: "Puerta",
      perfileria: "A30",
      status: "Programada",
      total: 1,
    },
  ]
  const [type, setType] = useState("")
  const [perfileria, setPerfileria] = useState("")

  // Filtros
  const filteredOrders = mockOrders.filter(order => {
    return (
      (!type || order.type === type) &&
      (!perfileria || order.perfileria === perfileria)
    )
  })

  // Obtener meses únicos de los mocks
  const months = Array.from(new Set(mockOrders.map(o => o.date.slice(0,7))))
  const types = Array.from(new Set(mockOrders.map(o => o.type)))
  const perfilerias = Array.from(new Set(mockOrders.map(o => o.perfileria)))

  return (
    <div>
      <button className="mb-4 text-blue-600 hover:underline" onClick={onBack}>&larr; Volver a clientes</button>
      <h3 className="text-lg font-bold mb-2">Órdenes de {client.name || client.nombre}</h3>
      <div className="flex gap-4 mb-4 flex-wrap">
        <div>
          <label className="block text-xs mb-1">Tipo</label>
          <select className="border rounded px-2 py-1 text-sm" value={type} onChange={e => setType(e.target.value)}>
            <option value="">Todos</option>
            {types.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs mb-1">Perfilería</label>
          <select className="border rounded px-2 py-1 text-sm" value={perfileria} onChange={e => setPerfileria(e.target.value)}>
            <option value="">Todas</option>
            {perfilerias.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full border text-sm">
          <thead>
            <tr className="bg-muted">
              <th className="px-3 py-2 text-left">ID</th>
              <th className="px-3 py-2 text-left">Fecha</th>
              <th className="px-3 py-2 text-left">Tipo</th>
              <th className="px-3 py-2 text-left">Perfilería</th>
              <th className="px-3 py-2 text-left">Estado</th>
              <th className="px-3 py-2 text-left">Cantidad</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-4">No hay órdenes para los filtros seleccionados.</td></tr>
            ) : filteredOrders.map(order => (
              <tr key={order.id} className="border-b">
                <td className="px-3 py-2">{order.id}</td>
                <td className="px-3 py-2">{order.date}</td>
                <td className="px-3 py-2">{order.type}</td>
                <td className="px-3 py-2">{order.perfileria}</td>
                <td className="px-3 py-2">{order.status}</td>
                <td className="px-3 py-2">{order.total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
