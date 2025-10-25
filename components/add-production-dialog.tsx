"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { CalendarIcon, Plus, Trash2, ArrowRight, ArrowDown, Edit, Copy } from "lucide-react"
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Switch } from "@/components/ui/switch"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useToast } from "@/hooks/use-toast"

// Types for our production system
export type Customer = {
  id: number
  customerUUID: string
  name: string
  address: string
  email: string
  phone: string
  createdAt: string
}

export type OrderStatus = {
  id: number
  code: string
  description: string
}

export type PvcProfile = {
  id: string
  name: string
  color: string
  width: number // in mm
  stockLength: number // in meters
  currentStock: number // in meters
  minStock: number // in meters
  pricePerMeter: number
}

export type Division = {
  id: string
  direction: "horizontal" | "vertical"
  position: number // percentage from top/left
}

export type OrderItem = {
  id: string
  productType: "Door" | "Window"
  width: number // in mm
  height: number // in mm
  quantity: number
  profileId: string
  customColor: boolean
  customColorName: string
  glassType: string
  hardwareType: string
  divisions: Division[]
  notes?: string
  materialUsage: {
    pvcProfileLength: number // in meters
    glassArea: number // in square meters
    hardwareUnits: number
    cost: number
  }
}

export type ProductionItem = {
  id: string
  orderNumber: string
  customerName: string
  items: OrderItem[]
  startDate: Date
  endDate: Date
  status: "Scheduled" | "In Progress" | "Completed" | "Delayed"
  assignedTo: string
  notes?: string
  totalMaterialUsage: {
    pvcProfileLength: number // in meters
    glassArea: number // in square meters
    hardwareUnits: number
    totalCost: number
  }
}

// Sample data for PVC profiles
const pvcProfiles: PvcProfile[] = [
  {
    id: "PVC001",
    name: "Standard Frame 60mm",
    color: "White",
    width: 60,
    stockLength: 6,
    currentStock: 120,
    minStock: 50,
    pricePerMeter: 12.5,
  },
  {
    id: "PVC002",
    name: "Standard Frame 70mm",
    color: "White",
    width: 70,
    stockLength: 6,
    currentStock: 85,
    minStock: 50,
    pricePerMeter: 14.75,
  },
  {
    id: "PVC003",
    name: "Standard Frame 60mm",
    color: "Brown",
    width: 60,
    stockLength: 6,
    currentStock: 35,
    minStock: 40,
    pricePerMeter: 15.25,
  },
  {
    id: "PVC004",
    name: "Standard Frame 70mm",
    color: "Brown",
    width: 70,
    stockLength: 6,
    currentStock: 42,
    minStock: 40,
    pricePerMeter: 17.5,
  },
  {
    id: "PVC005",
    name: "Reinforced Frame 80mm",
    color: "White",
    width: 80,
    stockLength: 6,
    currentStock: 65,
    minStock: 30,
    pricePerMeter: 18.75,
  },
  {
    id: "PVC006",
    name: "Reinforced Frame 80mm",
    color: "Brown",
    width: 80,
    stockLength: 6,
    currentStock: 28,
    minStock: 30,
    pricePerMeter: 21.25,
  },
]

// Sample data for glass types
const glassTypes = [
  { id: "GL001", name: "Single Glazed 4mm", pricePerSqM: 25 },
  { id: "GL002", name: "Double Glazed 4mm-16-4mm", pricePerSqM: 45 },
  { id: "GL003", name: "Triple Glazed 4mm-12-4mm-12-4mm", pricePerSqM: 75 },
  { id: "GL004", name: "Tempered Glass 6mm", pricePerSqM: 60 },
  { id: "GL005", name: "Laminated Glass 3+3mm", pricePerSqM: 70 },
]

// Sample data for hardware types
const hardwareTypes = [
  { id: "HW001", name: "Standard Window Handle", pricePerUnit: 8 },
  { id: "HW002", name: "Premium Window Handle", pricePerUnit: 15 },
  { id: "HW003", name: "Standard Door Handle", pricePerUnit: 25 },
  { id: "HW004", name: "Premium Door Handle", pricePerUnit: 45 },
  { id: "HW005", name: "Window Lock Mechanism", pricePerUnit: 12 },
  { id: "HW006", name: "Door Lock Mechanism", pricePerUnit: 35 },
]

// Sample data for teams
const teams = [
  { id: "TEAM001", name: "Team A" },
  { id: "TEAM002", name: "Team B" },
  { id: "TEAM003", name: "Team C" },
]

type AddProductionDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onAddProduction: (production: ProductionItem) => void
  onUpdateInventory: (materials: { profileId: string; length: number }[]) => void
}

export function AddProductionDialog({
  open,
  onOpenChange,
  onAddProduction,
  onUpdateInventory,
}: AddProductionDialogProps) {
  const [activeTab, setActiveTab] = useState("details")
  const [orderNumber, setOrderNumber] = useState("")
  const [customer, setCustomer] = useState<number | null>(null)
  const [showNewCustomerForm, setShowNewCustomerForm] = useState(false)
  const [newCustomerName, setNewCustomerName] = useState("")
  const [newCustomerAddress, setNewCustomerAddress] = useState("")
  const [newCustomerEmail, setNewCustomerEmail] = useState("")
  const [newCustomerPhone, setNewCustomerPhone] = useState("")
  const [customersList, setCustomersList] = useState<Customer[]>([])
  const [loadingCustomers, setLoadingCustomers] = useState(false)
  const [orderStatuses, setOrderStatuses] = useState<OrderStatus[]>([])
  const [loadingStatuses, setLoadingStatuses] = useState(false)
  const [status, setStatus] = useState<number>(2) // Default to SCHEDULED (id: 2)
  const [startDate, setStartDate] = useState<Date>(new Date())
  const [endDate, setEndDate] = useState<Date>(new Date())
  const [assignedTeam, setAssignedTeam] = useState("")
  const [notes, setNotes] = useState("")
  const [orderItems, setOrderItems] = useState<OrderItem[]>([])
  const [editingItemId, setEditingItemId] = useState<string | null>(null)
  const [showItemForm, setShowItemForm] = useState(false)

  // Current item being edited
  const [currentItem, setCurrentItem] = useState<OrderItem>({
    id: "",
    productType: "Window",
    width: 1000,
    height: 1000,
    quantity: 1,
    profileId: "",
    customColor: false,
    customColorName: "",
    glassType: "",
    hardwareType: "",
    divisions: [],
    materialUsage: {
      pvcProfileLength: 0,
      glassArea: 0,
      hardwareUnits: 0,
      cost: 0,
    },
  })

  // Total material usage for all items
  const [totalMaterialUsage, setTotalMaterialUsage] = useState({
    pvcProfileLength: 0,
    glassArea: 0,
    hardwareUnits: 0,
    totalCost: 0,
  })

  // Inventory check
  const [inventoryStatus, setInventoryStatus] = useState<{
    sufficient: boolean
    missingItems: { id: string; name: string; needed: number; available: number }[]
  }>({
    sufficient: true,
    missingItems: [],
  })

  // Load customers when dialog opens
  useEffect(() => {
    if (open) {
      loadCustomers()
      loadOrderStatuses()
    }
  }, [open])

  // Load customers from backend
  const loadCustomers = async () => {
    setLoadingCustomers(true)
    try {
      const response = await fetch('http://localhost:8080/auth/customers')
      if (response.ok) {
        const customers = await response.json()
        setCustomersList(customers)
      } else {
        console.error('Error loading customers:', response.statusText)
        toast({
          title: "Error",
          description: "No se pudieron cargar los clientes",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error('Error loading customers:', error)
      toast({
        title: "Error",
        description: "Error de conexión al cargar clientes",
        variant: "destructive",
      })
    } finally {
      setLoadingCustomers(false)
    }
  }

  // Load order statuses from backend
  const loadOrderStatuses = async () => {
    setLoadingStatuses(true)
    try {
      const response = await fetch('http://localhost:8080/auth/order-statuses')
      if (response.ok) {
        const statuses = await response.json()
        setOrderStatuses(statuses)
      } else {
        console.error('Error loading order statuses:', response.statusText)
        toast({
          title: "Error",
          description: "No se pudieron cargar los estados de orden",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error('Error loading order statuses:', error)
      toast({
        title: "Error",
        description: "Error de conexión al cargar estados de orden",
        variant: "destructive",
      })
    } finally {
      setLoadingStatuses(false)
    }
  }

  // Calculate material usage for current item
  useEffect(() => {
    if (showItemForm) {
      calculateItemMaterialUsage()
    }
  }, [
    currentItem.width,
    currentItem.height,
    currentItem.divisions,
    currentItem.profileId,
    currentItem.glassType,
    currentItem.hardwareType,
    currentItem.quantity,
    showItemForm,
  ])

  // Calculate total material usage when order items change
  useEffect(() => {
    calculateTotalMaterialUsage()
  }, [orderItems])

  const calculateItemMaterialUsage = () => {
    const { width, height, divisions, profileId, glassType, hardwareType, quantity, productType } = currentItem

    // Basic calculation for PVC profile length (perimeter + divisions)
    const perimeter = (2 * (width + height)) / 1000 // Convert to meters

    // Calculate additional length for divisions
    let divisionLength = 0
    divisions.forEach((div) => {
      if (div.direction === "horizontal") {
        divisionLength += width / 1000
      } else {
        divisionLength += height / 1000
      }
    })

    // Total PVC profile length needed
    const totalPvcLength = (perimeter + divisionLength) * quantity

    // Glass area calculation (accounting for divisions)
    // For simplicity, we'll assume each division creates equal sections
    const numHorizontalDivisions = divisions.filter((d) => d.direction === "horizontal").length
    const numVerticalDivisions = divisions.filter((d) => d.direction === "vertical").length

    // Calculate glass area with divisions
    const sectionsHorizontal = numHorizontalDivisions + 1
    const sectionsVertical = numVerticalDivisions + 1
    const totalSections = sectionsHorizontal * sectionsVertical

    // Assume each section needs its own glass pane
    const glassArea = (width / 1000) * (height / 1000) * quantity * totalSections

    // Hardware units (simplified - 1 per item for windows, 2 for doors)
    const hardwareUnits = productType === "Window" ? quantity : quantity * 2

    // Calculate total cost (simplified)
    const selectedProfile = pvcProfiles.find((p) => p.id === profileId)
    const selectedGlass = glassTypes.find((g) => g.id === glassType)
    const selectedHardware = hardwareTypes.find((h) => h.id === hardwareType)

    let itemCost = 0
    if (selectedProfile) itemCost += totalPvcLength * selectedProfile.pricePerMeter
    if (selectedGlass) itemCost += glassArea * selectedGlass.pricePerSqM
    if (selectedHardware) itemCost += hardwareUnits * selectedHardware.pricePerUnit

    setCurrentItem({
      ...currentItem,
      materialUsage: {
        pvcProfileLength: Number.parseFloat(totalPvcLength.toFixed(2)),
        glassArea: Number.parseFloat(glassArea.toFixed(2)),
        hardwareUnits,
        cost: Number.parseFloat(itemCost.toFixed(2)),
      },
    })

    // Check inventory for this item
    checkInventory(totalPvcLength, profileId)
  }

  const calculateTotalMaterialUsage = () => {
    let totalPvcLength = 0
    let totalGlassArea = 0
    let totalHardwareUnits = 0
    let totalCost = 0

    // Sum up all material usage from all items
    orderItems.forEach((item) => {
      totalPvcLength += item.materialUsage.pvcProfileLength
      totalGlassArea += item.materialUsage.glassArea
      totalHardwareUnits += item.materialUsage.hardwareUnits
      totalCost += item.materialUsage.cost
    })

    setTotalMaterialUsage({
      pvcProfileLength: Number.parseFloat(totalPvcLength.toFixed(2)),
      glassArea: Number.parseFloat(totalGlassArea.toFixed(2)),
      hardwareUnits: totalHardwareUnits,
      totalCost: Number.parseFloat(totalCost.toFixed(2)),
    })

    // Check inventory for all items
    checkTotalInventory()
  }

  const checkInventory = (neededLength: number, profileId: string) => {
    const selectedProfile = pvcProfiles.find((p) => p.id === profileId)

    if (!selectedProfile || currentItem.customColor) {
      setInventoryStatus({
        sufficient: true,
        missingItems: [],
      })
      return
    }

    const available = selectedProfile.currentStock
    const sufficient = available >= neededLength

    if (!sufficient) {
      setInventoryStatus({
        sufficient: false,
        missingItems: [
          {
            id: selectedProfile.id,
            name: `${selectedProfile.name} - ${selectedProfile.color}`,
            needed: Number.parseFloat(neededLength.toFixed(2)),
            available,
          },
        ],
      })
    } else {
      setInventoryStatus({
        sufficient: true,
        missingItems: [],
      })
    }
  }

  const checkTotalInventory = () => {
    // Group by profile ID to get total needed for each profile
    const profileNeeds = new Map<string, number>()

    orderItems.forEach((item) => {
      if (!item.customColor && item.profileId) {
        const currentNeed = profileNeeds.get(item.profileId) || 0
        profileNeeds.set(item.profileId, currentNeed + item.materialUsage.pvcProfileLength)
      }
    })

    // Check if we have enough of each profile
    const missingItems: { id: string; name: string; needed: number; available: number }[] = []

    profileNeeds.forEach((neededLength, profileId) => {
      const profile = pvcProfiles.find((p) => p.id === profileId)
      if (profile) {
        const available = profile.currentStock
        if (available < neededLength) {
          missingItems.push({
            id: profile.id,
            name: `${profile.name} - ${profile.color}`,
            needed: Number.parseFloat(neededLength.toFixed(2)),
            available,
          })
        }
      }
    })

    setInventoryStatus({
      sufficient: missingItems.length === 0,
      missingItems,
    })
  }

  const addDivision = () => {
    const newDivision: Division = {
      id: `div-${currentItem.divisions.length + 1}`,
      direction: "horizontal",
      position: 50,
    }
    setCurrentItem({
      ...currentItem,
      divisions: [...currentItem.divisions, newDivision],
    })
  }

  const updateDivision = (id: string, field: keyof Division, value: any) => {
    setCurrentItem({
      ...currentItem,
      divisions: currentItem.divisions.map((div) => (div.id === id ? { ...div, [field]: value } : div)),
    })
  }

  const removeDivision = (id: string) => {
    setCurrentItem({
      ...currentItem,
      divisions: currentItem.divisions.filter((div) => div.id !== id),
    })
  }

  const addOrUpdateItem = () => {
    if (editingItemId) {
      // Update existing item
      setOrderItems(
        orderItems.map((item) => (item.id === editingItemId ? { ...currentItem, id: editingItemId } : item)),
      )
    } else {
      // Add new item
      const newItemId = `item-${Date.now()}`
      setOrderItems([...orderItems, { ...currentItem, id: newItemId }])
    }

    // Reset form and hide it
    resetItemForm()
    setShowItemForm(false)
    setEditingItemId(null)
  }

  const editItem = (itemId: string) => {
    const itemToEdit = orderItems.find((item) => item.id === itemId)
    if (itemToEdit) {
      setCurrentItem({ ...itemToEdit })
      setEditingItemId(itemId)
      setShowItemForm(true)
    }
  }

  const duplicateItem = (itemId: string) => {
    const itemToDuplicate = orderItems.find((item) => item.id === itemId)
    if (itemToDuplicate) {
      const newItemId = `item-${Date.now()}`
      const newItem = { ...itemToDuplicate, id: newItemId }
      setOrderItems([...orderItems, newItem])
    }
  }

  const removeItem = (itemId: string) => {
    setOrderItems(orderItems.filter((item) => item.id !== itemId))
  }

  const resetItemForm = () => {
    setCurrentItem({
      id: "",
      productType: "Window",
      width: 1000,
      height: 1000,
      quantity: 1,
      profileId: "",
      customColor: false,
      customColorName: "",
      glassType: "",
      hardwareType: "",
      divisions: [],
      materialUsage: {
        pvcProfileLength: 0,
        glassArea: 0,
        hardwareUnits: 0,
        cost: 0,
      },
    })
  }

  const { toast } = useToast()

  const handleAddNewCustomer = async () => {
    if (newCustomerName.trim()) {
      try {
        const response = await fetch('http://localhost:8080/auth/customers', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: newCustomerName.trim(),
            address: newCustomerAddress.trim() || "No address provided",
            email: newCustomerEmail.trim() || "",
            phone: newCustomerPhone.trim() || "",
          }),
        })

        if (response.ok) {
          const newCustomer = await response.json()
          setCustomersList([...customersList, newCustomer])
          setCustomer(newCustomer.id)
          setNewCustomerName("")
          setNewCustomerAddress("")
          setNewCustomerEmail("")
          setNewCustomerPhone("")
          setShowNewCustomerForm(false)

          toast({
            title: "Cliente agregado",
            description: `"${newCustomerName.trim()}" ha sido agregado a la lista de clientes`,
            variant: "success",
          })
        } else {
          console.error('Error adding customer:', response.statusText)
          toast({
            title: "Error",
            description: "No se pudo agregar el cliente",
            variant: "destructive",
          })
        }
      } catch (error) {
        console.error('Error adding customer:', error)
        toast({
          title: "Error",
          description: "Error de conexión al agregar cliente",
          variant: "destructive",
        })
      }
    }
  }

  const cancelNewCustomer = () => {
    setNewCustomerName("")
    setNewCustomerAddress("")
    setNewCustomerEmail("")
    setNewCustomerPhone("")
    setShowNewCustomerForm(false)
  }

  const resetForm = () => {
    setOrderNumber("")
    setCustomer(null)
    setStatus(2) // Reset to SCHEDULED
    setStartDate(new Date())
    setEndDate(new Date())
    setAssignedTeam("")
    setNotes("")
    setOrderItems([])
    resetItemForm()
    setEditingItemId(null)
    setShowItemForm(false)
    setActiveTab("details")
    setShowNewCustomerForm(false)
    setNewCustomerName("")
    setNewCustomerAddress("")
    setNewCustomerEmail("")
    setNewCustomerPhone("")
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!customer) {
      toast({
        title: "Error",
        description: "Debes seleccionar un cliente",
        variant: "destructive",
      })
      return
    }

    try {
      // Create order in backend
      const orderData = {
        orderNumber: orderNumber || `ORD-${new Date().getFullYear()}-${Math.floor(Math.random() * 1000)}`,
        customerId: customer,
        statusId: status,
        startDate: startDate.toISOString().split('T')[0], // Format as YYYY-MM-DD
        endDate: endDate.toISOString().split('T')[0],
        notes: notes || undefined,
      }

      const response = await fetch('http://localhost:8080/auth/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      })

      if (response.ok) {
        const createdOrder = await response.json()
        
        // Create a new production item for local state
        const newProduction: ProductionItem = {
          id: `PROD${Math.floor(Math.random() * 10000).toString().padStart(4, "0")}`,
          orderNumber: createdOrder.orderNumber || orderData.orderNumber,
          customerName: customersList.find((c) => c.id === customer)?.name || "",
          items: [...orderItems],
          startDate,
          endDate,
          status: orderStatuses.find(s => s.id === status)?.code === "IN_PROGRESS" ? "In Progress" : 
                 orderStatuses.find(s => s.id === status)?.code === "COMPLETED" ? "Completed" : 
                 orderStatuses.find(s => s.id === status)?.code === "FOR_DELIVERY" ? "Completed" : "Scheduled",
          assignedTo: teams.find((t) => t.id === assignedTeam)?.name || "",
          notes,
          totalMaterialUsage: { ...totalMaterialUsage },
        }

        // Update inventory for all non-custom color items
        const materialsToUpdate = orderItems
          .filter((item) => !item.customColor && item.profileId)
          .map((item) => ({
            profileId: item.profileId,
            length: item.materialUsage.pvcProfileLength,
          }))

        if (materialsToUpdate.length > 0) {
          onUpdateInventory(materialsToUpdate)
        }

        // Add the production item locally
        onAddProduction(newProduction)

        // Show success notification
        toast({
          title: "Orden creada",
          description: `Orden ${newProduction.orderNumber} creada exitosamente en el backend`,
          variant: "success",
        })

        // Reset form
        resetForm()

        // Close dialog
        onOpenChange(false)
      } else {
        console.error('Error creating order:', response.statusText)
        const errorData = await response.json().catch(() => ({}))
        toast({
          title: "Error",
          description: `No se pudo crear la orden: ${errorData.message || response.statusText}`,
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error('Error creating order:', error)
      toast({
        title: "Error",
        description: "Error de conexión al crear la orden",
        variant: "destructive",
      })
    }
  }

  const getItemDescription = (item: OrderItem) => {
    const profile = pvcProfiles.find((p) => p.id === item.profileId)
    const profileName = profile ? profile.name : "Unknown Profile"
    const colorName = item.customColor ? item.customColorName : profile ? profile.color : "Unknown"

    return `${item.productType} - ${item.width}x${item.height}mm - ${profileName} (${colorName})`
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[900px] max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Add New Production</DialogTitle>
            <DialogDescription>Create a new production order with multiple items.</DialogDescription>
          </DialogHeader>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-5">
            <TabsList className="grid grid-cols-3 mb-4">
              <TabsTrigger value="details">Order Details</TabsTrigger>
              <TabsTrigger value="items">Order Items ({orderItems.length})</TabsTrigger>
              <TabsTrigger value="summary">Summary</TabsTrigger>
            </TabsList>

            <TabsContent value="details" className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="orderNumber">Order Number</Label>
                  <Input
                    id="orderNumber"
                    placeholder="Auto-generated if empty"
                    value={orderNumber}
                    onChange={(e) => setOrderNumber(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="customer">Customer</Label>
                    {!showNewCustomerForm && (
                      <Button type="button" variant="outline" size="sm" onClick={() => setShowNewCustomerForm(true)}>
                        <Plus className="mr-1 h-3 w-3" />
                        New Customer
                      </Button>
                    )}
                  </div>

                  {showNewCustomerForm ? (
                    <div className="space-y-3 p-3 border rounded-md bg-muted/50">
                      <div className="space-y-2">
                        <Label htmlFor="newCustomerName">Customer Name</Label>
                        <Input
                          id="newCustomerName"
                          placeholder="Enter customer name"
                          value={newCustomerName}
                          onChange={(e) => setNewCustomerName(e.target.value)}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="newCustomerAddress">Address (Optional)</Label>
                        <Input
                          id="newCustomerAddress"
                          placeholder="Enter customer address"
                          value={newCustomerAddress}
                          onChange={(e) => setNewCustomerAddress(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="newCustomerEmail">Email (Optional)</Label>
                        <Input
                          id="newCustomerEmail"
                          type="email"
                          placeholder="Enter customer email"
                          value={newCustomerEmail}
                          onChange={(e) => setNewCustomerEmail(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="newCustomerPhone">Phone (Optional)</Label>
                        <Input
                          id="newCustomerPhone"
                          type="tel"
                          placeholder="Enter customer phone"
                          value={newCustomerPhone}
                          onChange={(e) => setNewCustomerPhone(e.target.value)}
                        />
                      </div>
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          size="sm"
                          onClick={handleAddNewCustomer}
                          disabled={!newCustomerName.trim()}
                        >
                          Add Customer
                        </Button>
                        <Button type="button" variant="outline" size="sm" onClick={cancelNewCustomer}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <Select value={customer?.toString() || ""} onValueChange={(value) => setCustomer(value ? Number(value) : null)}>
                      <SelectTrigger>
                        <SelectValue placeholder={loadingCustomers ? "Loading customers..." : "Select customer"} />
                      </SelectTrigger>
                      <SelectContent>
                        {loadingCustomers ? (
                          <div className="p-2 text-center text-sm text-muted-foreground">
                            Loading customers...
                          </div>
                        ) : customersList.length === 0 ? (
                          <div className="p-2 text-center text-sm text-muted-foreground">
                            No customers found
                          </div>
                        ) : (
                          customersList.map((c) => (
                            <SelectItem key={c.id} value={c.id.toString()}>
                              {c.name}
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="status">Order Status</Label>
                  <Select value={status.toString()} onValueChange={(value) => setStatus(Number(value))}>
                    <SelectTrigger>
                      <SelectValue placeholder={loadingStatuses ? "Loading statuses..." : "Select status"} />
                    </SelectTrigger>
                    <SelectContent>
                      {loadingStatuses ? (
                        <div className="p-2 text-center text-sm text-muted-foreground">
                          Loading statuses...
                        </div>
                      ) : orderStatuses.length === 0 ? (
                        <div className="p-2 text-center text-sm text-muted-foreground">
                          No statuses found
                        </div>
                      ) : (
                        orderStatuses
                          .filter(status => status.code !== "FOR_DELIVERY")
                          .map((status) => (
                            <SelectItem key={status.id} value={status.id.toString()}>
                              {status.description}
                            </SelectItem>
                          ))
                      )}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Start Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !startDate && "text-muted-foreground",
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {startDate ? format(startDate, "PPP") : <span>Pick a date</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={startDate}
                        onSelect={(date) => date && setStartDate(date)}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-2">
                  <Label>End Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !endDate && "text-muted-foreground",
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {endDate ? format(endDate, "PPP") : <span>Pick a date</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={endDate}
                        onSelect={(date) => date && setEndDate(date)}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="team">Assigned Team</Label>
                  <Select value={assignedTeam} onValueChange={setAssignedTeam}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select team" />
                    </SelectTrigger>
                    <SelectContent>
                      {teams.map((team) => (
                        <SelectItem key={team.id} value={team.id}>
                          {team.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Order Notes</Label>
                <Textarea
                  id="notes"
                  placeholder="Additional notes or special requirements for the entire order"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="min-h-[100px]"
                />
              </div>

              <div className="flex justify-end">
                <Button type="button" onClick={() => setActiveTab("items")}>
                  Next
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="items" className="space-y-4 mt-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-medium">Order Items</h3>
                {!showItemForm && (
                  <Button type="button" onClick={() => setShowItemForm(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Item
                  </Button>
                )}
              </div>

              {showItemForm ? (
                <Card>
                  <CardHeader>
                    <CardTitle>{editingItemId ? "Edit Item" : "Add New Item"}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Product Type</Label>
                          <RadioGroup
                            value={currentItem.productType}
                            onValueChange={(value) =>
                              setCurrentItem({ ...currentItem, productType: value as "Door" | "Window" })
                            }
                            className="flex space-x-4"
                          >
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="Window" id="window" />
                              <Label htmlFor="window">Window</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="Door" id="door" />
                              <Label htmlFor="door">Door</Label>
                            </div>
                          </RadioGroup>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="quantity">Quantity</Label>
                          <Input
                            id="quantity"
                            type="number"
                            min="1"
                            value={currentItem.quantity}
                            onChange={(e) =>
                              setCurrentItem({
                                ...currentItem,
                                quantity: Number.parseInt(e.target.value) || 1,
                              })
                            }
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="width">Width (mm)</Label>
                          <Input
                            id="width"
                            type="number"
                            min="300"
                            max="3000"
                            value={currentItem.width}
                            onChange={(e) =>
                              setCurrentItem({
                                ...currentItem,
                                width: Number.parseInt(e.target.value) || 0,
                              })
                            }
                            required
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="height">Height (mm)</Label>
                          <Input
                            id="height"
                            type="number"
                            min="300"
                            max="3000"
                            value={currentItem.height}
                            onChange={(e) =>
                              setCurrentItem({
                                ...currentItem,
                                height: Number.parseInt(e.target.value) || 0,
                              })
                            }
                            required
                          />
                        </div>

                        <div className="space-y-2 col-span-2">
                          <div className="flex items-center justify-between">
                            <Label htmlFor="profile">PVC Profile</Label>
                            <div className="flex items-center space-x-2">
                              <Label htmlFor="customColor" className="text-sm">
                                Custom Color
                              </Label>
                              <Switch
                                id="customColor"
                                checked={currentItem.customColor}
                                onCheckedChange={(checked) => setCurrentItem({ ...currentItem, customColor: checked })}
                              />
                            </div>
                          </div>

                          {!currentItem.customColor ? (
                            <Select
                              value={currentItem.profileId}
                              onValueChange={(value) => setCurrentItem({ ...currentItem, profileId: value })}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select PVC profile" />
                              </SelectTrigger>
                              <SelectContent>
                                {pvcProfiles.map((profile) => (
                                  <SelectItem key={profile.id} value={profile.id}>
                                    {profile.name} - {profile.color} ({profile.width}mm)
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          ) : (
                            <div className="grid grid-cols-2 gap-4">
                              <Select
                                value={currentItem.profileId}
                                onValueChange={(value) => setCurrentItem({ ...currentItem, profileId: value })}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Select PVC profile type" />
                                </SelectTrigger>
                                <SelectContent>
                                  {Array.from(new Set(pvcProfiles.map((p) => p.name))).map((name) => (
                                    <SelectItem key={name} value={pvcProfiles.find((p) => p.name === name)?.id || ""}>
                                      {name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>

                              <Input
                                placeholder="Enter custom color"
                                value={currentItem.customColorName}
                                onChange={(e) => setCurrentItem({ ...currentItem, customColorName: e.target.value })}
                                required={currentItem.customColor}
                              />
                            </div>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="glass">Glass Type</Label>
                          <Select
                            value={currentItem.glassType}
                            onValueChange={(value) => setCurrentItem({ ...currentItem, glassType: value })}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select glass type" />
                            </SelectTrigger>
                            <SelectContent>
                              {glassTypes.map((glass) => (
                                <SelectItem key={glass.id} value={glass.id}>
                                  {glass.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="hardware">Hardware Type</Label>
                          <Select
                            value={currentItem.hardwareType}
                            onValueChange={(value) => setCurrentItem({ ...currentItem, hardwareType: value })}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select hardware type" />
                            </SelectTrigger>
                            <SelectContent>
                              {hardwareTypes
                                .filter(
                                  (hw) =>
                                    (currentItem.productType === "Window" && hw.name.includes("Window")) ||
                                    (currentItem.productType === "Door" && hw.name.includes("Door")) ||
                                    (!hw.name.includes("Window") && !hw.name.includes("Door")),
                                )
                                .map((hardware) => (
                                  <SelectItem key={hardware.id} value={hardware.id}>
                                    {hardware.name}
                                  </SelectItem>
                                ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <Label>Divisions</Label>
                          <Button type="button" onClick={addDivision} size="sm">
                            <Plus className="mr-2 h-4 w-4" />
                            Add Division
                          </Button>
                        </div>

                        {currentItem.divisions.length === 0 ? (
                          <div className="text-center py-4 text-muted-foreground border border-dashed rounded-md">
                            No divisions added. Click "Add Division" to create sections.
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {currentItem.divisions.map((division) => (
                              <div
                                key={division.id}
                                className="grid grid-cols-3 gap-4 items-center border p-3 rounded-md"
                              >
                                <div className="space-y-1">
                                  <Label className="text-xs">Direction</Label>
                                  <div className="flex space-x-2">
                                    <Button
                                      type="button"
                                      variant={division.direction === "horizontal" ? "default" : "outline"}
                                      size="sm"
                                      className="flex-1 h-8"
                                      onClick={() => updateDivision(division.id, "direction", "horizontal")}
                                    >
                                      <ArrowRight className="h-3 w-3 mr-1" />H
                                    </Button>
                                    <Button
                                      type="button"
                                      variant={division.direction === "vertical" ? "default" : "outline"}
                                      size="sm"
                                      className="flex-1 h-8"
                                      onClick={() => updateDivision(division.id, "direction", "vertical")}
                                    >
                                      <ArrowDown className="h-3 w-3 mr-1" />V
                                    </Button>
                                  </div>
                                </div>

                                <div className="space-y-1">
                                  <Label className="text-xs">Position ({division.position}%)</Label>
                                  <Input
                                    type="range"
                                    min="10"
                                    max="90"
                                    value={division.position}
                                    onChange={(e) =>
                                      updateDivision(division.id, "position", Number.parseInt(e.target.value))
                                    }
                                    className="h-8"
                                  />
                                </div>

                                <div className="flex justify-end">
                                  <Button
                                    type="button"
                                    variant="destructive"
                                    size="icon"
                                    className="h-8 w-8"
                                    onClick={() => removeDivision(division.id)}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="itemNotes">Item Notes</Label>
                        <Textarea
                          id="itemNotes"
                          placeholder="Additional notes for this specific item"
                          value={currentItem.notes || ""}
                          onChange={(e) => setCurrentItem({ ...currentItem, notes: e.target.value })}
                          className="min-h-[80px]"
                        />
                      </div>

                      {/* Material usage for this item */}
                      <div className="bg-muted p-3 rounded-md">
                        <h4 className="font-medium mb-2">Material Requirements</h4>
                        <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">PVC Profile:</span>
                            <span>{currentItem.materialUsage.pvcProfileLength} meters</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Glass:</span>
                            <span>{currentItem.materialUsage.glassArea} m²</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Hardware:</span>
                            <span>{currentItem.materialUsage.hardwareUnits} units</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Cost:</span>
                            <span>${currentItem.materialUsage.cost.toFixed(2)}</span>
                          </div>
                        </div>

                        {!inventoryStatus.sufficient && (
                          <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded-md text-sm">
                            <span className="text-red-700 font-medium">Insufficient Inventory</span>
                            {inventoryStatus.missingItems.map((item, index) => (
                              <div key={index} className="text-xs mt-1">
                                <span className="font-medium">{item.name}:</span> Need {item.needed} meters, have{" "}
                                {item.available} meters
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="flex justify-between">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setShowItemForm(false)
                        setEditingItemId(null)
                      }}
                    >
                      Cancel
                    </Button>
                    <Button type="button" onClick={addOrUpdateItem}>
                      {editingItemId ? "Update Item" : "Add to Order"}
                    </Button>
                  </CardFooter>
                </Card>
              ) : (
                <>
                  {orderItems.length === 0 ? (
                    <div className="text-center py-12 border border-dashed rounded-md">
                      <p className="text-muted-foreground mb-4">No items added to this order yet.</p>
                      <Button type="button" onClick={() => setShowItemForm(true)}>
                        <Plus className="mr-2 h-4 w-4" />
                        Add First Item
                      </Button>
                    </div>
                  ) : (
                    <ScrollArea className="h-[400px] rounded-md border p-4">
                      <div className="space-y-4">
                        {orderItems.map((item) => (
                          <Card key={item.id}>
                            <CardHeader className="pb-2">
                              <div className="flex justify-between items-start">
                                <CardTitle className="text-base">
                                  {item.productType} ({item.quantity})
                                </CardTitle>
                                <div className="flex space-x-1">
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="icon"
                                    className="h-7 w-7"
                                    onClick={() => editItem(item.id)}
                                  >
                                    <Edit className="h-3.5 w-3.5" />
                                  </Button>
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="icon"
                                    className="h-7 w-7"
                                    onClick={() => duplicateItem(item.id)}
                                  >
                                    <Copy className="h-3.5 w-3.5" />
                                  </Button>
                                  <Button
                                    type="button"
                                    variant="destructive"
                                    size="icon"
                                    className="h-7 w-7"
                                    onClick={() => removeItem(item.id)}
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </Button>
                                </div>
                              </div>
                            </CardHeader>
                            <CardContent>
                              <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                                <div className="flex justify-between">
                                  <span className="text-muted-foreground">Dimensions:</span>
                                  <span>
                                    {item.width} x {item.height} mm
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-muted-foreground">Profile:</span>
                                  <span>
                                    {item.customColor
                                      ? `${
                                          pvcProfiles.find((p) => p.id === item.profileId)?.name || "Not selected"
                                        } - ${item.customColorName}`
                                      : `${
                                          pvcProfiles.find((p) => p.id === item.profileId)?.name || "Not selected"
                                        } - ${pvcProfiles.find((p) => p.id === item.profileId)?.color || ""}`}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-muted-foreground">Glass:</span>
                                  <span>{glassTypes.find((g) => g.id === item.glassType)?.name || "Not selected"}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-muted-foreground">Hardware:</span>
                                  <span>
                                    {hardwareTypes.find((h) => h.id === item.hardwareType)?.name || "Not selected"}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-muted-foreground">Divisions:</span>
                                  <span>{item.divisions.length}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-muted-foreground">Material:</span>
                                  <span>
                                    {item.materialUsage.pvcProfileLength} m, {item.materialUsage.glassArea} m²
                                  </span>
                                </div>
                              </div>
                              {item.customColor && (
                                <Badge variant="outline" className="mt-2 bg-amber-50 text-amber-700 border-amber-200">
                                  Custom Color: {item.customColorName}
                                </Badge>
                              )}
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </ScrollArea>
                  )}
                </>
              )}

              <div className="flex justify-between">
                <Button type="button" variant="outline" onClick={() => setActiveTab("details")}>
                  Previous
                </Button>
                <Button type="button" onClick={() => setActiveTab("summary")} disabled={orderItems.length === 0}>
                  Next
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="summary" className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-medium mb-4">Order Summary</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Order Number:</span>
                      <span className="font-medium">
                        {orderNumber || `ORD-${new Date().getFullYear()}-${Math.floor(Math.random() * 1000)}`}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Customer:</span>
                      <span className="font-medium">
                        {customersList.find((c) => c.id === customer)?.name || "Not selected"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Items:</span>
                      <span className="font-medium">{orderItems.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Production Period:</span>
                      <span className="font-medium">
                        {format(startDate, "MMM d, yyyy")} - {format(endDate, "MMM d, yyyy")}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Assigned To:</span>
                      <span className="font-medium">
                        {teams.find((t) => t.id === assignedTeam)?.name || "Not assigned"}
                      </span>
                    </div>
                  </div>

                  <h4 className="text-md font-medium mt-6 mb-3">Order Items</h4>
                  <div className="space-y-3">
                    {orderItems.map((item, index) => (
                      <div key={item.id} className="p-3 border rounded-md">
                        <div className="flex justify-between">
                          <span className="font-medium">
                            {index + 1}. {item.productType}
                          </span>
                          <span>
                            {item.width} x {item.height} mm ({item.quantity})
                          </span>
                        </div>
                        <div className="text-sm text-muted-foreground mt-1">{getItemDescription(item)}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-medium mb-4">Material Requirements</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">PVC Profile:</span>
                      <span className="font-medium">{totalMaterialUsage.pvcProfileLength} meters</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Glass:</span>
                      <span className="font-medium">{totalMaterialUsage.glassArea} m²</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Hardware Units:</span>
                      <span className="font-medium">{totalMaterialUsage.hardwareUnits}</span>
                    </div>
                    <div className="flex justify-between font-bold mt-4 pt-2 border-t">
                      <span>Estimated Cost:</span>
                      <span>${totalMaterialUsage.totalCost.toFixed(2)}</span>
                    </div>

                    {!inventoryStatus.sufficient && (
                      <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
                        <h4 className="text-red-700 font-medium mb-2">Insufficient Inventory</h4>
                        {inventoryStatus.missingItems.map((item, index) => (
                          <div key={index} className="text-sm">
                            <span className="font-medium">{item.name}:</span> Need {item.needed} meters, have{" "}
                            {item.available} meters
                            <Badge variant="destructive" className="ml-2">
                              Order {(item.needed - item.available).toFixed(2)} meters
                            </Badge>
                          </div>
                        ))}
                      </div>
                    )}

                    {orderItems.some((item) => item.customColor) && (
                      <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-md">
                        <h4 className="text-amber-700 font-medium mb-2">Custom Color Orders Required</h4>
                        <div className="space-y-2">
                          {orderItems
                            .filter((item) => item.customColor)
                            .map((item) => (
                              <div key={item.id} className="text-sm">
                                <span className="font-medium">
                                  {pvcProfiles.find((p) => p.id === item.profileId)?.name || "Profile"} -{" "}
                                  {item.customColorName}:
                                </span>{" "}
                                {item.materialUsage.pvcProfileLength} meters needed
                                <Badge variant="outline" className="ml-2 bg-amber-100 text-amber-800 border-amber-300">
                                  Special Order
                                </Badge>
                              </div>
                            ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex justify-between">
                <Button type="button" variant="outline" onClick={() => setActiveTab("items")}>
                  Previous
                </Button>
                <div className="space-x-2">
                  <Button type="button" variant="outline" onClick={() => resetForm()}>
                    Reset
                  </Button>
                  <Button type="submit" disabled={orderItems.length === 0}>
                    Create Production
                  </Button>
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <DialogFooter className="mt-6">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
