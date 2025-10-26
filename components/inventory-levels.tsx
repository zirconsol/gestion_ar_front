"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Search, Plus, AlertTriangle, Filter, ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox"
import { AddInventoryDialog, type InventoryItem } from "@/components/add-inventory-dialog"
import { InventoryActionDialog } from "@/components/inventory-action-dialog"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useToast } from "@/hooks/use-toast"

type CategoryFilter = {
  "PVC Profile": boolean
  Hardware: boolean
  Glass: boolean
  Other: boolean
}

export function InventoryLevels({ initialLowStockFilter = false }: { initialLowStockFilter?: boolean }) {
  const [searchTerm, setSearchTerm] = useState("")
  const [inventoryData, setInventoryData] = useState<InventoryItem[]>([])
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isActionDialogOpen, setIsActionDialogOpen] = useState(false)
  const [isRestockDialogOpen, setIsRestockDialogOpen] = useState(false)
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null)
  const [showLowStockOnly, setShowLowStockOnly] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [sortField, setSortField] = useState<"name" | "category" | "currentStock" | null>(null)
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc")
  const { toast } = useToast()
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>({
    "PVC Profile": false,
    Hardware: false,
    Glass: false,
    Other: false,
  })

  useEffect(() => {
    const fetchInventory = async () => {
      try {
        const response = await fetch("/auth/inventory")
        if (!response.ok) {
          throw new Error("Failed to fetch inventory")
        }
        const data = await response.json()
        setInventoryData(data)
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to load inventory data",
          variant: "destructive",
        })
      } finally {
        setIsLoading(false)
      }
    }

    fetchInventory()
  }, [toast])

  const handleAddItem = async () => {
    try {
      const response = await fetch("/auth/inventory")
      if (!response.ok) {
        throw new Error("Failed to fetch inventory")
      }
      const data = await response.json()
      setInventoryData(data)
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to refresh inventory data",
        variant: "destructive",
    })
    }
  }

  const handleActionSelect = (action: "add" | "restock") => {
    if (action === "add") {
      setIsAddDialogOpen(true)
    } else if (action === "restock") {
      // Si hay un item seleccionado, abrir directamente el diálogo de restock
      if (selectedItem) {
        setIsRestockDialogOpen(true)
      } else {
        // Si no hay item seleccionado, mostrar mensaje
        toast({
          title: "Error",
          description: "Por favor selecciona un producto para hacer restock",
          variant: "destructive",
        })
      }
    }
  }

  const handleQuickRestock = (item: InventoryItem) => {
    setSelectedItem(item)
    setIsRestockDialogOpen(true)
  }

  const handleSort = (field: "name" | "category" | "currentStock") => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc")
    } else {
      setSortField(field)
      setSortDirection("asc")
    }
  }

  const getSortIcon = (field: "name" | "category" | "currentStock") => {
    if (sortField !== field) {
      return <ArrowUpDown className="h-4 w-4 text-muted-foreground" />
    }
    return sortDirection === "asc" ? 
      <ArrowUp className="h-4 w-4" /> : 
      <ArrowDown className="h-4 w-4" />
  }

  const filteredAndSortedItems = inventoryData
    .filter((item) => {
      const matchesSearch = searchTerm === "" || item.name.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesCategory =
        Object.values(categoryFilter).every((value) => !value) || categoryFilter[item.category as keyof CategoryFilter]
      const matchesStockLevel = !showLowStockOnly || item.currentStock <= item.minStock
      return matchesSearch && matchesCategory && matchesStockLevel
    })
    .sort((a, b) => {
      if (!sortField) return 0

      let aValue: string | number
      let bValue: string | number

      switch (sortField) {
        case "name":
          aValue = a.name.toLowerCase()
          bValue = b.name.toLowerCase()
          break
        case "category":
          aValue = a.category.toLowerCase()
          bValue = b.category.toLowerCase()
          break
        case "currentStock":
          aValue = a.currentStock
          bValue = b.currentStock
          break
        default:
          return 0
      }

      if (aValue < bValue) return sortDirection === "asc" ? -1 : 1
      if (aValue > bValue) return sortDirection === "asc" ? 1 : -1
      return 0
    })

  const activeFiltersCount = Object.values(categoryFilter).filter(Boolean).length + (showLowStockOnly ? 1 : 0)

  const toggleCategory = (category: keyof CategoryFilter) => {
    setCategoryFilter((prev) => ({
      ...prev,
      [category]: !prev[category],
    }))
  }

  if (isLoading) {
    return <div className="flex items-center justify-center h-64">Loading inventory...</div>
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight">Inventory Levels</h2>
      <div className="flex items-center gap-2">
          <Button onClick={() => setIsActionDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Item
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-1 items-center space-x-2">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
              placeholder="Search items..."
            className="pl-8"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="h-8 gap-1">
            <Filter className="h-3.5 w-3.5" />
              Filters
            {activeFiltersCount > 0 && (
              <Badge variant="secondary" className="ml-1 rounded-sm px-1 font-normal">
                {activeFiltersCount}
                </Badge>
              )}
            </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <div className="flex flex-wrap gap-2">
          {Object.entries(categoryFilter).map(([category, isActive]) => (
            <Button
              key={category}
              variant={isActive ? "default" : "outline"}
              size="sm"
              className="h-8 gap-2"
              onClick={() => toggleCategory(category as keyof CategoryFilter)}
            >
              <Checkbox
                checked={isActive}
                onCheckedChange={() => toggleCategory(category as keyof CategoryFilter)}
                className="h-3.5 w-3.5"
              />
              {category}
            </Button>
          ))}
        </div>
        <div className="ml-auto">
          <Button
            variant={showLowStockOnly ? "default" : "outline"}
            size="sm"
            className="h-8 gap-2 bg-[#256beb] text-black border-black hover:bg-[#256beb]/90 hover:text-black hover:border-black"
            onClick={() => setShowLowStockOnly(!showLowStockOnly)}
          >
            <Checkbox
              checked={showLowStockOnly}
              onCheckedChange={() => setShowLowStockOnly(!showLowStockOnly)}
              className="h-3.5 w-3.5 border-black data-[state=checked]:bg-black data-[state=checked]:text-white"
            />
            Show Low Stock
        </Button>
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product ID</TableHead>
              <TableHead 
                className="cursor-pointer hover:bg-muted/50 select-none"
                onClick={() => handleSort("name")}
              >
                <div className="flex items-center gap-2">
                  Name
                  {getSortIcon("name")}
                </div>
              </TableHead>
              <TableHead 
                className="cursor-pointer hover:bg-muted/50 select-none"
                onClick={() => handleSort("category")}
              >
                <div className="flex items-center gap-2">
                  Category
                  {getSortIcon("category")}
                </div>
              </TableHead>
              <TableHead 
                className="cursor-pointer hover:bg-muted/50 select-none"
                onClick={() => handleSort("currentStock")}
              >
                <div className="flex items-center gap-2">
                  Current Stock
                  {getSortIcon("currentStock")}
                </div>
              </TableHead>
              <TableHead>Unit</TableHead>
              <TableHead>Supplier</TableHead>
              <TableHead>Last Order</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center">
                  <div className="flex items-center justify-center">
                    <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
                    <span className="ml-2">Loading...</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : filteredAndSortedItems.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center">
                  No items found
                </TableCell>
              </TableRow>
            ) : (
              filteredAndSortedItems.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>{item.product_id}</TableCell>
                  <TableCell>{item.name}</TableCell>
                  <TableCell>{item.category}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {item.currentStock}
                      {item.currentStock <= item.minStock && (
                        <Badge variant="destructive" className="h-5">
                          Low Stock
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>{item.unit}</TableCell>
                  <TableCell>{item.supplier}</TableCell>
                  <TableCell>{item.lastOrderDate}</TableCell>
                  <TableCell>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleQuickRestock(item)}
                      className="h-8 w-8 p-0 hover:bg-green-50 hover:border-green-300"
                    >
                      <Plus className="h-4 w-4 text-green-600" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <InventoryActionDialog 
        open={isActionDialogOpen} 
        onOpenChange={setIsActionDialogOpen} 
        onSelectAction={handleActionSelect} 
      />
      <AddInventoryDialog 
        open={isAddDialogOpen} 
        onOpenChange={setIsAddDialogOpen} 
        onAddItem={handleAddItem} 
        mode="add"
      />
      <AddInventoryDialog 
        open={isRestockDialogOpen} 
        onOpenChange={setIsRestockDialogOpen} 
        onAddItem={handleAddItem} 
        mode="restock"
        existingItem={selectedItem || undefined}
      />
    </div>
  )
}
