"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Package, ArrowDownUp, Download, Upload, AlertTriangle } from "lucide-react"
import Link from "next/link"
import { InventoryLevels } from "@/components/inventory-levels"
import { ThemeToggle } from "@/components/theme-toggle"
// Importar useSearchParams y useState al inicio del archivo
import { useSearchParams } from "next/navigation"
import { Badge } from "@/components/ui/badge"
import { useEffect, useState } from "react"

type InventorySummary = {
  category: string
  total: number
  unit: string
  belowMinStock: number
}

// Modificar la función InventoryPage para que verifique el parámetro de consulta
export default function InventoryPage() {
  const searchParams = useSearchParams()
  const filterParam = searchParams.get("filter")

  // Determinar el valor predeterminado de la pestaña basado en el parámetro de consulta
  const defaultTab = filterParam === "lowstock" ? "all" : "all"

  // Determinar si debemos mostrar solo elementos con bajo stock
  const showLowStockOnly = filterParam === "lowstock"

  const [summaryData, setSummaryData] = useState<InventorySummary[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const response = await fetch("http://localhost:8080/auth/inventory/summary")
        if (!response.ok) {
          throw new Error("Failed to fetch inventory summary")
        }
        const data = await response.json()
        setSummaryData(data)
      } catch (error) {
        console.error("Error fetching inventory summary:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchSummary()
  }, [])

  return (
    <div className="flex min-h-screen w-full flex-col">
      <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6">
        <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
          <Package className="h-6 w-6" />
          <span>PVC Production Manager</span>
        </Link>
        <nav className="ml-auto flex gap-2 items-center">
          <Button variant="outline" size="sm" asChild>
            <Link href="/inventory" className="font-bold">
              Inventory
            </Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href="/production">Production</Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href="/tasks">Tasks</Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href="/reports">Reports</Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href="/">Logout</Link>
          </Button>
          <ThemeToggle />
        </nav>
      </header>
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Inventory Management</h1>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          {isLoading ? (
            // Loading state for cards
            Array(4)
              .fill(0)
              .map((_, index) => (
                <Card key={index}>
            <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">
                      <div className="h-4 w-24 animate-pulse bg-muted rounded"></div>
                    </CardTitle>
            </CardHeader>
            <CardContent>
                    <div className="h-8 w-32 animate-pulse bg-muted rounded mb-2"></div>
                    <div className="h-4 w-48 animate-pulse bg-muted rounded"></div>
            </CardContent>
          </Card>
              ))
          ) : (
            // Actual data cards
            summaryData.map((item) => (
              <Card key={item.category}>
            <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">{item.category}</CardTitle>
            </CardHeader>
            <CardContent>
                  <div className="text-2xl font-bold">
                    {item.total} {item.unit}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {item.belowMinStock === 0
                      ? "All items in stock"
                      : item.belowMinStock === 1
                      ? "1 item below minimum stock"
                      : `${item.belowMinStock} items below minimum stock`}
                  </p>
            </CardContent>
          </Card>
            ))
          )}
        </div>

        <Tabs defaultValue={defaultTab}>
          <TabsList>
            <TabsTrigger value="all">All Items</TabsTrigger>
            <TabsTrigger value="pvc">PVC Profiles</TabsTrigger>
            <TabsTrigger value="hardware">Hardware</TabsTrigger>
            <TabsTrigger value="glass">Glass</TabsTrigger>
            <TabsTrigger value="other">Other</TabsTrigger>
          </TabsList>
          <TabsContent value="all" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Inventory Items</CardTitle>
                <CardDescription>Manage your inventory of PVC profiles, hardware, and other materials</CardDescription>
                {showLowStockOnly && (
                  <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 mt-2">
                    <AlertTriangle className="h-3 w-3 mr-1" />
                    Showing Low Stock Items Only
                  </Badge>
                )}
              </CardHeader>
              <CardContent>
                <InventoryLevels initialLowStockFilter={showLowStockOnly} />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="pvc" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>PVC Profiles</CardTitle>
                <CardDescription>Manage your inventory of PVC profiles</CardDescription>
              </CardHeader>
              <CardContent>
                <InventoryLevels />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="hardware" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Hardware</CardTitle>
                <CardDescription>Manage your inventory of hardware components</CardDescription>
              </CardHeader>
              <CardContent>
                <InventoryLevels />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="glass" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Glass</CardTitle>
                <CardDescription>Manage your inventory of glass panels</CardDescription>
              </CardHeader>
              <CardContent>
                <InventoryLevels />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="other" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Other Materials</CardTitle>
                <CardDescription>Manage your inventory of other materials</CardDescription>
              </CardHeader>
              <CardContent>
                <InventoryLevels />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
        <div className="flex justify-end gap-2 mt-4">
          <Button variant="outline" className="gap-2">
            <Upload className="h-4 w-4" />
            Import Inventory
          </Button>
          <Button variant="outline" className="gap-2">
            <Download className="h-4 w-4" />
            Export Inventory
          </Button>
        </div>
      </main>
    </div>
  )
}
