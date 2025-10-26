"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { CalendarDays, ChevronLeft, ChevronRight, Filter, Plus, Info } from "lucide-react"
import { AddProductionDialog, type ProductionItem } from "@/components/add-production-dialog"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { useToast } from "@/hooks/use-toast"
import { addDays, startOfMonth, endOfMonth, isSameDay, isWithinInterval, startOfWeek, endOfWeek, format, getDay } from "date-fns"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Checkbox } from "@/components/ui/checkbox"
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuCheckboxItem } from "@/components/ui/dropdown-menu"
import { X } from "lucide-react"

export type ProductionData = {
  id: string
  orderNumber: string
  customerName: string
  productType: "Door" | "Window" | "Mixed"
  productDetails: string
  quantity: number
  startDate: Date
  endDate: Date
  status: "Scheduled" | "In Progress" | "Completed" | "Delayed" | "Delivery"
  assignedTo: string
}

const productionData: ProductionData[] = [
  {
    id: "PROD001",
    orderNumber: "ORD-2023-042",
    customerName: "Johnson Residence",
    productType: "Door",
    productDetails: "Front Entry Door - White PVC 90x210cm",
    quantity: 1,
    startDate: new Date(2023, 4, 15),
    endDate: new Date(2023, 4, 17),
    status: "In Progress",
    assignedTo: "Team A",
  },
  {
    id: "PROD002",
    orderNumber: "ORD-2023-043",
    customerName: "Smith Apartments",
    productType: "Window",
    productDetails: "Sliding Windows - White PVC 120x100cm",
    quantity: 6,
    startDate: new Date(2023, 4, 16),
    endDate: new Date(2023, 4, 19),
    status: "Scheduled",
    assignedTo: "Team B",
  },
  {
    id: "PROD003",
    orderNumber: "ORD-2023-040",
    customerName: "Green Office Building",
    productType: "Window",
    productDetails: "Fixed Windows - Brown PVC 80x120cm",
    quantity: 12,
    startDate: new Date(2023, 4, 14),
    endDate: new Date(2023, 4, 18),
    status: "In Progress",
    assignedTo: "Team C",
  },
  {
    id: "PROD004",
    orderNumber: "ORD-2023-039",
    customerName: "Wilson Home",
    productType: "Door",
    productDetails: "Patio Door - White PVC 200x210cm",
    quantity: 1,
    startDate: new Date(2023, 4, 13),
    endDate: new Date(2023, 4, 16),
    status: "Completed",
    assignedTo: "Team A",
  },
  {
    id: "PROD005",
    orderNumber: "ORD-2023-044",
    customerName: "Taylor Construction",
    productType: "Window",
    productDetails: "Casement Windows - White PVC 60x90cm",
    quantity: 8,
    startDate: new Date(2023, 4, 17),
    endDate: new Date(2023, 4, 20),
    status: "Scheduled",
    assignedTo: "Team B",
  },
]

const statusSolidColors = {
  Scheduled: "bg-[#444857] text-white", // gris oscuro
  "In Progress": "bg-orange-500 text-white",
  Completed: "bg-green-600 text-white",
  Delivery: "bg-[#23408e] text-white",
  Delayed: "bg-red-600 text-white",
} as const;

export function ProductionSchedule({ detailed = false }: { detailed?: boolean }) {
  const { toast } = useToast()
  const [date, setDate] = useState<Date | undefined>(new Date())
  const [typeFilters, setTypeFilters] = useState<string[]>([])
  const [statusFilters, setStatusFilters] = useState<string[]>([])
  const [view, setView] = useState<'today' | 'week' | 'month'>('month')
  const [productions, setProductions] = useState<ProductionData[]>(() => {
    // Pedidos mock para el mes actual
    const now = new Date()
    const year = now.getFullYear()
    const month = now.getMonth()
    return [
      {
        id: "MOCK1",
        orderNumber: "ORD-MOCK-001",
        customerName: "Cliente Uno",
        productType: "Door",
        productDetails: "Puerta de entrada",
        quantity: 1,
        startDate: new Date(year, month, 5),
        endDate: new Date(year, month, 8),
        status: "In Progress",
        assignedTo: "Team A",
      },
      {
        id: "MOCK2",
        orderNumber: "ORD-MOCK-002",
        customerName: "Cliente Dos",
        productType: "Window",
        productDetails: "Ventana corrediza",
        quantity: 2,
        startDate: new Date(year, month, 12),
        endDate: new Date(year, month, 15),
        status: "Completed",
        assignedTo: "Team B",
      },
      {
        id: "MOCK3",
        orderNumber: "ORD-MOCK-003",
        customerName: "Cliente Tres",
        productType: "Window",
        productDetails: "Ventana fija",
        quantity: 3,
        startDate: new Date(year, month, 20),
        endDate: new Date(year, month, 25),
        status: "Scheduled",
        assignedTo: "Team C",
      },
      ...productionData,
    ]
  })
  const [dialogOpen, setDialogOpen] = useState(false)
  const [inventoryUpdated, setInventoryUpdated] = useState(false)
  const [selectedDay, setSelectedDay] = useState<Date | null>(null)
  const [showDayDetail, setShowDayDetail] = useState(false)

  const handleAddProduction = (production: ProductionItem) => {
    // Determine if this is a mixed order (has both doors and windows)
    const hasDoors = production.items.some((item) => item.productType === "Door")
    const hasWindows = production.items.some((item) => item.productType === "Window")
    const productType = hasDoors && hasWindows ? "Mixed" : hasDoors ? "Door" : "Window"

    // Calculate total quantity
    const totalQuantity = production.items.reduce((sum, item) => sum + item.quantity, 0)

    // Create a summary of the items
    const itemSummary = `${production.items.length} items: ${production.items
      .map((item) => `${item.quantity}x ${item.productType} ${item.width}x${item.height}mm`)
      .join(", ")}`

    const newProduction: ProductionData = {
      id: production.id,
      orderNumber: production.orderNumber,
      customerName: production.customerName,
      productType,
      productDetails: itemSummary,
      quantity: totalQuantity,
      startDate: production.startDate,
      endDate: production.endDate,
      status: production.status,
      assignedTo: production.assignedTo,
    }

    // Add to the beginning of the array so it appears first
    setProductions([newProduction, ...productions])

    // Show success notification
    toast({
      title: "Producción agregada",
      description: `${production.orderNumber} programada del ${production.startDate.toLocaleDateString()} al ${production.endDate.toLocaleDateString()}`,
      variant: "success",
    })
  }

  const handleUpdateInventory = (materials: { profileId: string; length: number }[]) => {
    // In a real application, this would update the inventory in the database
    console.log("Updating inventory:", materials)
    setInventoryUpdated(true)

    // Reset the flag after 3 seconds
    setTimeout(() => {
      setInventoryUpdated(false)
    }, 3000)
  }

  if (detailed) {
    // --- Vista según filtro ---
    const currentDate = date || new Date()
    let daysArray: Date[] = []
    let filteredItems: ProductionData[] = []
    let columns = 1
    let labelMes = format(currentDate, 'MMMM yyyy')

    // --- Lógica de filtrado combinada ---
    const filterProductions = (items: ProductionData[]) => {
      return items.filter((item) => {
        const typeOk = typeFilters.length === 0 || typeFilters.includes(item.productType)
        const statusOk = statusFilters.length === 0 || statusFilters.includes(item.status)
        return typeOk && statusOk
      })
    }

    // --- Botones de filtro siempre visibles ---
    const filterOptions = [
      { label: "Puerta", value: "Door", type: "type" },
      { label: "Ventana", value: "Window", type: "type" },
      { label: "Mixto", value: "Mixed", type: "type" },
      { label: "Scheduled", value: "Scheduled", type: "status" },
      { label: "In Progress", value: "In Progress", type: "status" },
      { label: "Completed", value: "Completed", type: "status" },
      { label: "Delayed", value: "Delayed", type: "status" },
    ]

    const handleRemoveFilter = (type: "type" | "status", value: string) => {
      if (type === "type") setTypeFilters((prev) => prev.filter((t) => t !== value))
      if (type === "status") setStatusFilters((prev) => prev.filter((s) => s !== value))
    }

    const filterButtons = (
      <div className="flex items-center gap-2 mb-4 flex-wrap">
        <Button
          variant={view === 'today' ? 'default' : 'outline'}
          size="sm"
          onClick={() => {
            setView('today');
            setDate(new Date());
          }}
        >
          Hoy
        </Button>
        <Button
          variant={view === 'week' ? 'default' : 'outline'}
          size="sm"
          onClick={() => {
            setView('week');
            setDate(new Date());
          }}
        >
          Current Week
        </Button>
        <Button
          variant={view === 'month' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setView('month')}
        >
          Mes
        </Button>
        {/* Selector de mes solo visible en vista mensual */}
        {view === 'month' && (
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setDate((prev) => {
                const d = new Date(prev || new Date())
                d.setMonth(d.getMonth() - 1)
                return d
              })}
              aria-label="Mes anterior"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="font-semibold text-base min-w-[120px] text-center">
              {labelMes.charAt(0).toUpperCase() + labelMes.slice(1)}
            </span>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setDate((prev) => {
                const d = new Date(prev || new Date())
                d.setMonth(d.getMonth() + 1)
                return d
              })}
              aria-label="Mes siguiente"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
        {/* Dropdown de filtros combinados */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="h-8 gap-2 min-w-[120px]">
              Filtros
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-48">
            <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground">Tipo de producto</div>
            {filterOptions.filter(f => f.type === "type").map(opt => (
              <DropdownMenuCheckboxItem
                key={opt.value}
                checked={typeFilters.includes(opt.value)}
                onCheckedChange={() => setTypeFilters((prev) => prev.includes(opt.value) ? prev.filter(t => t !== opt.value) : [...prev, opt.value])}
              >
                {opt.label}
              </DropdownMenuCheckboxItem>
            ))}
            <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground mt-2">Estado</div>
            {filterOptions.filter(f => f.type === "status").map(opt => (
              <DropdownMenuCheckboxItem
                key={opt.value}
                checked={statusFilters.includes(opt.value)}
                onCheckedChange={() => setStatusFilters((prev) => prev.includes(opt.value) ? prev.filter(s => s !== opt.value) : [...prev, opt.value])}
              >
                {opt.label}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        {/* Etiquetas de filtros activos */}
        <div className="flex flex-wrap gap-1 ml-2">
          {typeFilters.map((type) => (
            <Badge key={type} className="flex items-center gap-1 bg-blue-100 text-blue-800 border-blue-200">
              {filterOptions.find(f => f.value === type)?.label || type}
              <button
                className="ml-1 hover:text-red-500"
                onClick={() => handleRemoveFilter("type", type)}
                type="button"
                tabIndex={-1}
              >
                <X className="w-3 h-3" />
              </button>
            </Badge>
          ))}
          {statusFilters.map((status) => (
            <Badge key={status} className="flex items-center gap-1 bg-green-100 text-green-800 border-green-200">
              {filterOptions.find(f => f.value === status)?.label || status}
              <button
                className="ml-1 hover:text-red-500"
                onClick={() => handleRemoveFilter("status", status)}
                type="button"
                tabIndex={-1}
              >
                <X className="w-3 h-3" />
              </button>
            </Badge>
          ))}
        </div>
        <Button onClick={() => setDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Production
        </Button>
      </div>
    )

    if (view === 'today') {
      daysArray = [currentDate]
      filteredItems = filterProductions(
        productions.filter((item) =>
          isSameDay(item.startDate, currentDate) ||
          isSameDay(item.endDate, currentDate) ||
          (item.startDate <= currentDate && item.endDate >= currentDate)
        )
      )
      columns = 1
      return (
        <div className="space-y-4">
          {filterButtons}
          {/* ...grilla de un solo día igual que antes... */}
          <div className={`grid grid-cols-1 md:grid-cols-1 gap-2`}>
            {daysArray.map((day, index) => {
              const dayItems = filteredItems.filter((item) =>
                item.startDate <= day && item.endDate >= day
              )
              return (
                <div key={index} className="space-y-2">
                  <div className="text-center font-medium p-2 bg-muted rounded-md">
                    {day.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
                  </div>
                  {dayItems.length === 0 ? (
                    <div className="h-20 border border-dashed rounded-md flex items-center justify-center text-muted-foreground text-sm">
                      No production
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {dayItems.map((item) => {
                        const baseColorClass = statusSolidColors[item.status as keyof typeof statusSolidColors]
                        const isDelivery = isSameDay(day, item.endDate)
                        const colorClass = isDelivery ? statusSolidColors.Delivery : baseColorClass
                        const label = isDelivery ? "Delivery" : item.status
                        return (
                          <div key={`${item.id}-${index}`} className={`relative rounded-lg p-3 ${colorClass}`} style={{minHeight: '90px'}}>
                            <span className="absolute top-2 right-3 text-xs font-bold bg-white/20 px-2 py-0.5 rounded">
                              {label}
                            </span>
                            <div className="text-xs font-bold truncate">{item.orderNumber}</div>
                            <div className="text-xs truncate">{item.customerName}</div>
                            <div className="text-xs opacity-80 truncate">{item.productType} ({item.quantity})</div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
          <AddProductionDialog
            open={dialogOpen}
            onOpenChange={setDialogOpen}
            onAddProduction={handleAddProduction}
            onUpdateInventory={handleUpdateInventory}
          />
        </div>
      )
    } else if (view === 'week') {
      const start = startOfWeek(currentDate, { weekStartsOn: 1 })
      daysArray = Array.from({ length: 7 }, (_, i) => addDays(start, i))
      filteredItems = filterProductions(
        productions.filter((item) =>
          isWithinInterval(item.startDate, { start, end: addDays(start, 6) }) ||
          isWithinInterval(item.endDate, { start, end: addDays(start, 6) }) ||
          (item.startDate <= start && item.endDate >= addDays(start, 6))
        )
      )
      columns = 7
      return (
        <div className="space-y-4">
          {filterButtons}
          <div className={`grid grid-cols-1 md:grid-cols-7 gap-2`}>
            {daysArray.map((day, index) => {
              const dayItems = filteredItems.filter((item) =>
                item.startDate <= day && item.endDate >= day
              )
              const showItems = dayItems.slice(0, 4)
              const extraCount = dayItems.length > 4 ? dayItems.length - 4 : 0
              return (
                <div key={index} className="space-y-2">
                  <div className="text-center font-medium p-2 bg-muted rounded-md">
                    {day.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
                  </div>
                  {showItems.length === 0 ? (
                    <div className="h-20 border border-dashed rounded-md flex items-center justify-center text-muted-foreground text-sm">
                      No production
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {showItems.map((item) => {
                        const baseColorClass = statusSolidColors[item.status as keyof typeof statusSolidColors]
                        const isDelivery = isSameDay(day, item.endDate)
                        const colorClass = isDelivery ? statusSolidColors.Delivery : baseColorClass
                        const label = isDelivery ? "Delivery" : item.status
                        return (
                          <div key={`${item.id}-${index}`} className={`relative rounded-lg p-3 ${colorClass}`} style={{minHeight: '90px'}}>
                            <span className="absolute top-2 right-3 text-xs font-bold bg-white/20 px-2 py-0.5 rounded">
                              {label}
                            </span>
                            <div className="text-xs font-bold truncate">{item.orderNumber}</div>
                            <div className="text-xs truncate">{item.customerName}</div>
                            <div className="text-xs opacity-80 truncate">{item.productType} ({item.quantity})</div>
                          </div>
                        )
                      })}
                      {extraCount > 0 && (
                        <div className="rounded-lg p-3 bg-gray-700 text-white text-xs font-bold flex items-center justify-center" style={{minHeight: '40px'}}>
                          +{extraCount} más
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
          <AddProductionDialog
            open={dialogOpen}
            onOpenChange={setDialogOpen}
            onAddProduction={handleAddProduction}
            onUpdateInventory={handleUpdateInventory}
          />
        </div>
      )
    } else {
      // Vista mensual: grilla de 7 columnas (lunes a domingo), filas por semana
      const startMonth = startOfMonth(currentDate)
      const endMonth = endOfMonth(currentDate)
      const firstDayOfGrid = startOfWeek(startMonth, { weekStartsOn: 1 })
      const lastDayOfGrid = endOfWeek(endMonth, { weekStartsOn: 1 })
      const totalDays = Math.ceil((lastDayOfGrid.getTime() - firstDayOfGrid.getTime()) / (1000 * 60 * 60 * 24)) + 1
      const daysGrid = Array.from({ length: totalDays }, (_, i) => addDays(firstDayOfGrid, i))
      const weeks = Array.from({ length: Math.ceil(daysGrid.length / 7) }, (_, i) => daysGrid.slice(i * 7, i * 7 + 7))
      filteredItems = filterProductions(
        productions.filter((item) =>
          isWithinInterval(item.startDate, { start: startMonth, end: endMonth }) ||
          isWithinInterval(item.endDate, { start: startMonth, end: endMonth }) ||
          (item.startDate <= startMonth && item.endDate >= endMonth)
        )
      )
      return (
        <div className="space-y-4">
          {filterButtons}
          <table className="w-full border-separate border-spacing-2">
            <tbody>
              {weeks.map((week, wIdx) => (
                <tr key={wIdx}>
                  {week.map((day, dIdx) => {
                    if (day.getMonth() !== currentDate.getMonth()) {
                      return <td key={dIdx} className="align-top min-w-[140px]" />
                    }
                    const dayItems = filteredItems.filter((item) =>
                      item.startDate <= day && item.endDate >= day
                    )
                    const isSelected = selectedDay && isSameDay(day, selectedDay)
                    return (
                      <td
                        key={dIdx}
                        className={`align-top min-w-[140px] group cursor-pointer transition-all ${isSelected ? 'ring-2 ring-blue-400 bg-blue-900/60 text-white' : 'hover:ring-2 hover:ring-blue-300 hover:bg-blue-900/30'}`}
                        onClick={() => { setSelectedDay(day); setShowDayDetail(true); }}
                      >
                        <div className="text-center font-medium p-2 bg-muted rounded-md mb-1">
                          {day.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
                        </div>
                        <div className="space-y-2">
                          {dayItems.length === 0 ? (
                            <div className="h-16 border border-dashed rounded-md flex items-center justify-center text-muted-foreground text-xs">
                              No production
                            </div>
                          ) : (
                            dayItems.map((item, idx) => {
                              const baseColorClass = statusSolidColors[item.status as keyof typeof statusSolidColors]
                              const isDelivery = isSameDay(day, item.endDate)
                              const colorClass = isDelivery ? statusSolidColors.Delivery : baseColorClass
                              const label = isDelivery ? "Delivery" : item.status
                              return (
                                <div
                                  key={`${item.id}-${idx}`}
                                  className={`relative rounded-lg p-3 ${colorClass}`}
                                  style={{minHeight: '70px'}}
                                >
                                  <span className="absolute top-2 right-3 text-xs font-bold bg-white/20 px-2 py-0.5 rounded">
                                    {label}
                                  </span>
                                  <div className="text-xs font-bold truncate">{item.orderNumber}</div>
                                  <div className="text-xs truncate">{item.customerName}</div>
                                  <div className="text-xs opacity-80 truncate">{item.productType} ({item.quantity})</div>
                                </div>
                              )
                            })
                          )}
                        </div>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          {/* Modal de detalle diario */}
          <Dialog open={showDayDetail} onOpenChange={(open) => {
            setShowDayDetail(open);
            if (!open) setSelectedDay(null);
          }}>
            <DialogContent className="max-w-2xl backdrop-blur-sm bg-black/70">
              <DialogHeader>
                <DialogTitle className="text-xl font-bold">
                  {selectedDay && selectedDay.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
                </DialogTitle>
              </DialogHeader>
              <div className="mt-4 space-y-4">
                {selectedDay && (() => {
                  const dayItems = filteredItems.filter((item) =>
                    item.startDate <= selectedDay && item.endDate >= selectedDay
                  )
                  if (dayItems.length === 0) {
                    return <div className="text-center text-muted-foreground">No production</div>
                  }
                  return dayItems.map((item) => (
                    <div key={item.id} className={`rounded-lg p-4 shadow border ${statusSolidColors[item.status as keyof typeof statusSolidColors]}`}>
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 mb-2">
                        <div className="font-semibold text-base">{item.orderNumber} - {item.customerName}</div>
                        <Badge className={statusSolidColors[item.status as keyof typeof statusSolidColors]}>{item.status}</Badge>
                      </div>
                      <div className="text-sm mb-1"><span className="font-medium">Producto:</span> {item.productType} ({item.quantity})</div>
                      <div className="text-sm mb-1"><span className="font-medium">Detalles:</span> {item.productDetails}</div>
                      <div className="text-sm mb-1"><span className="font-medium">Equipo asignado:</span> {item.assignedTo}</div>
                      <div className="text-xs text-white/80">Desde: {item.startDate.toLocaleDateString()} &mdash; Hasta: {item.endDate.toLocaleDateString()}</div>
                    </div>
                  ))
                })()}
              </div>
            </DialogContent>
          </Dialog>
          <AddProductionDialog
            open={dialogOpen}
            onOpenChange={setDialogOpen}
            onAddProduction={handleAddProduction}
            onUpdateInventory={handleUpdateInventory}
          />
        </div>
      )
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CalendarDays className="h-5 w-5 text-muted-foreground" />
          <span className="font-medium">
            {startOfWeek(date || new Date(), { weekStartsOn: 1 }).toLocaleDateString("en-US", { month: "short", day: "numeric" })} -
            {endOfWeek(date || new Date(), { weekStartsOn: 1 }).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
          </span>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Filter className="mr-2 h-4 w-4" />
            Filter
          </Button>
          <Button size="sm" onClick={() => setDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add
          </Button>
        </div>
      </div>

      {inventoryUpdated && (
        <div className="bg-green-50 text-green-700 p-2 rounded border border-green-200 text-sm">
          Inventory has been updated successfully.
        </div>
      )}

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order</TableHead>
              <TableHead>Product</TableHead>
              <TableHead>Quantity</TableHead>
              <TableHead>Dates</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Team</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {productions.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="font-medium">{item.orderNumber}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    {item.productType}
                    {item.productType === "Mixed" && (
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger>
                            <Info className="h-3.5 w-3.5 text-muted-foreground" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p className="text-xs">{item.productDetails}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground">{item.customerName}</div>
                </TableCell>
                <TableCell>{item.quantity}</TableCell>
                <TableCell>
                  <div className="text-xs">Start: {item.startDate.toLocaleDateString()}</div>
                  <div className="text-xs">End: {item.endDate.toLocaleDateString()}</div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className={statusSolidColors[item.status as keyof typeof statusSolidColors]}>
                    {item.status}
                  </Badge>
                </TableCell>
                <TableCell>{item.assignedTo}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <AddProductionDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onAddProduction={handleAddProduction}
        onUpdateInventory={handleUpdateInventory}
      />
    </div>
  )
}
