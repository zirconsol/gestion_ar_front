"use client"
import { useMemo, useState } from "react"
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

// Copiamos la lógica de los datos mock y reales de production-schedule
const getAllProductions = (): ProductionData[] => {
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth()
  // Mocks del mes actual
  const mocks: ProductionData[] = [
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
  ]
  // Datos reales (los mismos que en production-schedule)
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
  return [...mocks, ...productionData]
}

const statusSolidColors = {
  Scheduled: "bg-[#444857] text-white", // gris oscuro
  "In Progress": "bg-orange-500 text-white",
  Completed: "bg-green-600 text-white",
  Delivery: "bg-[#23408e] text-white",
  Delayed: "bg-red-600 text-white",
} as const;

export function OrdersTable() {
  // Solo mostrar Scheduled o In Progress
  const orders = useMemo(() => getAllProductions().filter(o => o.status === "Scheduled" || o.status === "In Progress"), [])
  const [editOrder, setEditOrder] = useState<ProductionData | null>(null)
  const [editTab, setEditTab] = useState<'estado' | 'fechas' | 'productos'>('estado')
  const [editState, setEditState] = useState<{ status: string; startDate: string; endDate: string }>({ status: '', startDate: '', endDate: '' })

  const handleEditClick = (order: ProductionData, tab: 'estado' | 'fechas' | 'productos' = 'estado') => {
    setEditOrder(order)
    setEditTab(tab)
    setEditState({
      status: order.status,
      startDate: order.startDate.toISOString().slice(0, 10),
      endDate: order.endDate.toISOString().slice(0, 10),
    })
  }

  const handleEditChange = (field: string, value: string) => {
    setEditState((prev) => ({ ...prev, [field]: value }))
  }

  const handleSave = () => {
    // Aquí iría la lógica para guardar los cambios (actualizar backend o estado global)
    setEditOrder(null)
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
          {orders.map((item) => (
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
              {editTab === 'estado' && (
                <div>
                  <label className="block text-xs font-semibold mb-1">Estado</label>
                  <Select value={editState.status} onValueChange={v => handleEditChange('status', v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Estado" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Scheduled">Scheduled</SelectItem>
                      <SelectItem value="In Progress">In Progress</SelectItem>
                      <SelectItem value="Completed">Completed</SelectItem>
                      <SelectItem value="Delayed">Delayed</SelectItem>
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
                  <Button type="button" variant="outline" className="w-full">Agregar/Editar productos</Button>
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