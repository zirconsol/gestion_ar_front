"use client"

import { useEffect, useMemo, useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Info, Edit } from "lucide-react"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { ProductionData } from "./production-schedule"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu"
import { ordersApi, orderStatusApi } from "@/lib/api/orders-api"
import { Order, OrderStatus } from "@/types/orders"

// Helpers de mapeo entre backend y UI
type OrderRow = ProductionData & { backend: Order }

const uiStatusFromBackend = (st: OrderStatus): ProductionData["status"] | "Delivery" => {
  switch (st) {
    case OrderStatus.SCHEDULED:
      return "Scheduled"
    case OrderStatus.IN_PROGRESS:
      return "In Progress"
    case OrderStatus.FOR_DELIVERY:
      return "Delivery"
    case OrderStatus.COMPLETED:
      return "Completed"
    default:
      return "Scheduled"
  }
}

const productTypeFromItems = (items: Order["items"]): ProductionData["productType"] => {
  const hasDoor = items.some(i => i.category?.toLowerCase().includes("door") || i.productName?.toLowerCase().includes("door"))
  const hasWindow = items.some(i => i.category?.toLowerCase().includes("window") || i.productName?.toLowerCase().includes("window"))
  if (hasDoor && hasWindow) return "Mixed"
  if (hasDoor) return "Door"
  if (hasWindow) return "Window"
  return "Mixed"
}

const summarizeItems = (items: Order["items"]): string => {
  const total = items.reduce((acc, it) => acc + (it.quantity || 0), 0)
  const details = items.map(it => `${it.quantity}x ${it.productName || it.category}`)
  return `${items.length} items (${total} uds): ${details.join(", ")}`
}

const toDate = (s?: string): Date | undefined => (s ? new Date(s) : undefined)

const mapOrderToRow = (o: Order): OrderRow => {
  const start = toDate(o.startedAt) || toDate(o.scheduledDate) || toDate(o.createdAt) || new Date()
  const end = toDate(o.deliveredAt) || toDate(o.finishedAt) || toDate(o.scheduledDate) || toDate(o.updatedAt) || new Date()
  return {
    backend: o,
    id: o.id,
    orderNumber: o.orderNumber,
    customerName: o.customerName,
    productType: productTypeFromItems(o.items || []),
    productDetails: summarizeItems(o.items || []),
    quantity: (o.items || []).reduce((acc, it) => acc + (it.quantity || 0), 0),
    startDate: start!,
    endDate: end!,
    status: uiStatusFromBackend(o.status),
    assignedTo: "-",
  }
}

const statusSolidColors = {
  Scheduled: "bg-[#444857] text-white", // gris oscuro
  "In Progress": "bg-orange-500 text-white",
  Completed: "bg-green-600 text-white",
  Delivery: "bg-[#23408e] text-white",
  Delayed: "bg-red-600 text-white",
} as const;

export function OrdersTable() {
  const [rows, setRows] = useState<OrderRow[]>([])
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)
  const [editOrder, setEditOrder] = useState<OrderRow | null>(null)
  const [editTab, setEditTab] = useState<'estado' | 'fechas' | 'productos'>('estado')
  const [editState, setEditState] = useState<{ status: string; startDate: string; endDate: string }>({ status: '', startDate: '', endDate: '' })

  const fetchOrders = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await ordersApi.getOrders({ page: 1, size: 100 })
      const onlyActive = res.data.filter(o => [OrderStatus.SCHEDULED, OrderStatus.IN_PROGRESS].includes(o.status))
      setRows(onlyActive.map(mapOrderToRow))
    } catch (e: any) {
      setError(e?.message || 'Error cargando órdenes')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOrders()
  }, [])

  const handleEditClick = (order: OrderRow, tab: 'estado' | 'fechas' | 'productos' = 'estado') => {
    setEditOrder(order)
    setEditTab(tab)
    setEditState({
      status: order.status,
      startDate: order.backend.scheduledDate ? order.backend.scheduledDate.slice(0, 10) : order.startDate.toISOString().slice(0, 10),
      endDate: order.endDate.toISOString().slice(0, 10),
    })
  }

  const handleEditChange = (field: string, value: string) => {
    setEditState((prev) => ({ ...prev, [field]: value }))
  }

  const backendStatusFromUi = (label: string): OrderStatus | null => {
    switch (label) {
      case 'Scheduled': return OrderStatus.SCHEDULED
      case 'In Progress': return OrderStatus.IN_PROGRESS
      case 'Delivery': return OrderStatus.FOR_DELIVERY
      case 'Completed': return OrderStatus.COMPLETED
      default: return null
    }
  }

  const allowedNextStatuses = (current: OrderStatus): string[] => {
    switch (current) {
      case OrderStatus.DRAFT: return ['Scheduled']
      case OrderStatus.SCHEDULED: return ['In Progress']
      case OrderStatus.IN_PROGRESS: return ['Delivery']
      case OrderStatus.FOR_DELIVERY: return ['Completed']
      default: return []
    }
  }

  const handleSave = async () => {
    if (!editOrder) return
    try {
      // Guardar según pestaña activa
      if (editTab === 'estado') {
        const currentBackendStatus = editOrder.backend.status
        const targetLabel = editState.status
        const target = backendStatusFromUi(targetLabel)
        if (target && target !== currentBackendStatus) {
          // Ejecutar transición válida
          if (currentBackendStatus === OrderStatus.DRAFT && target === OrderStatus.SCHEDULED) {
            await orderStatusApi.confirmOrder(editOrder.backend.id)
          } else if (currentBackendStatus === OrderStatus.SCHEDULED && target === OrderStatus.IN_PROGRESS) {
            await orderStatusApi.startOrder(editOrder.backend.id)
          } else if (currentBackendStatus === OrderStatus.IN_PROGRESS && target === OrderStatus.FOR_DELIVERY) {
            await orderStatusApi.finishOrder(editOrder.backend.id)
          } else if (currentBackendStatus === OrderStatus.FOR_DELIVERY && target === OrderStatus.COMPLETED) {
            await orderStatusApi.deliverOrder(editOrder.backend.id)
          }
        }
      } else if (editTab === 'fechas') {
        const newDate = editState.startDate
        const prev = editOrder.backend.scheduledDate?.slice(0, 10)
        if (newDate && newDate !== prev) {
          await ordersApi.updateOrder(editOrder.backend.id, { scheduledDate: newDate })
        }
      }
      await fetchOrders()
      setEditOrder(null)
    } catch (e) {
      console.error(e)
    }
  }

  return (
    <div className="rounded-md border overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Orden</TableHead>
            <TableHead>Producto</TableHead>
            <TableHead>Cantidad</TableHead>
            <TableHead>Fechas</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead>Equipo</TableHead>
            <TableHead>Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading && (
            <TableRow>
              <TableCell colSpan={7} className="text-center text-sm text-muted-foreground">Cargando órdenes…</TableCell>
            </TableRow>
          )}
          {error && !loading && (
            <TableRow>
              <TableCell colSpan={7} className="text-center text-sm text-red-500">{error}</TableCell>
            </TableRow>
          )}
          {!loading && !error && rows.map((item) => (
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
                <div className="text-xs">Inicio: {item.startDate.toLocaleDateString()}</div>
                <div className="text-xs">Fin: {item.endDate.toLocaleDateString()}</div>
              </TableCell>
              <TableCell>
                <Badge variant="outline" className={statusSolidColors[item.status as keyof typeof statusSolidColors]}>
                  {item.status}
                </Badge>
              </TableCell>
              <TableCell>{item.assignedTo}</TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button size="icon" variant="outline">
                      <Edit className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => handleEditClick(item, 'productos')}>Agregar/Editar productos</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleEditClick(item, 'fechas')}>Cambiar fechas</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleEditClick(item, 'estado')}>Cambiar estado</DropdownMenuItem>
                    
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {/* Modal de edición */}
      <Dialog open={!!editOrder} onOpenChange={(open) => !open && setEditOrder(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Orden</DialogTitle>
          </DialogHeader>
          {editOrder && (
            <form className="space-y-4">
              <div className="flex gap-2 mb-2">
                <Button type="button" variant={editTab === 'productos' ? 'default' : 'outline'} size="sm" onClick={() => setEditTab('productos')}>Productos</Button>
                <Button type="button" variant={editTab === 'estado' ? 'default' : 'outline'} size="sm" onClick={() => setEditTab('estado')}>Estado</Button>
                <Button type="button" variant={editTab === 'fechas' ? 'default' : 'outline'} size="sm" onClick={() => setEditTab('fechas')}>Fechas</Button>
              </div>
              {editTab === 'estado' && editOrder && (
                <div>
                  <label className="block text-xs font-semibold mb-1">Estado</label>
                  <Select value={editState.status} onValueChange={v => handleEditChange('status', v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Estado" />
                    </SelectTrigger>
                    <SelectContent>
                      {/* Solo mostrar transiciones válidas */}
                      <SelectItem value={uiStatusFromBackend(editOrder.backend.status)}>
                        {uiStatusFromBackend(editOrder.backend.status)} (actual)
                      </SelectItem>
                      {allowedNextStatuses(editOrder.backend.status).map(label => (
                        <SelectItem key={label} value={label}>{label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
              {editTab === 'fechas' && (
                <div className="flex gap-2">
                  <div className="flex-1">
                    <label className="block text-xs font-semibold mb-1">Fecha inicio</label>
                    <Input type="date" value={editState.startDate} onChange={e => handleEditChange('startDate', e.target.value)} />
                  </div>
                  <div className="flex-1">
                    <label className="block text-xs font-semibold mb-1">Fecha fin</label>
                    <Input type="date" value={editState.endDate} onChange={e => handleEditChange('endDate', e.target.value)} />
                  </div>
                </div>
              )}
              {editTab === 'productos' && (
                <div>
                  <Button type="button" variant="outline" className="w-full" disabled>
                    Agregar/Editar productos (próximamente)
                  </Button>
                </div>
              )}
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setEditOrder(null)}>Cancelar</Button>
                <Button type="button" onClick={handleSave}>Guardar</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
export type { ProductionData }
