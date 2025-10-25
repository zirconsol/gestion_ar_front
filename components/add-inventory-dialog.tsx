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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"

export type InventoryItem = {
  id: string
  product_id: string
  name: string
  category: string
  currentStock: number
  minStock: number
  unit: string
  supplier: string
  lastOrderDate: string
}

type AddInventoryDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onAddItem: (item: InventoryItem) => void
}

export function AddInventoryDialog({ open, onOpenChange, onAddItem }: AddInventoryDialogProps) {
  const [id, setId] = useState("")
  const [product_id, setProductId] = useState("")
  const [name, setName] = useState("")
  const [category, setCategory] = useState("")
  const [currentStock, setCurrentStock] = useState("")
  const [minStock, setMinStock] = useState("")
  const [unit, setUnit] = useState("")
  const [supplier, setSupplier] = useState("")
  const [lastOrderDate, setLastOrderDate] = useState(new Date().toISOString().split("T")[0])
  const [lastId, setLastId] = useState("0")
  const { toast } = useToast()

  // Obtener el último ID al abrir el diálogo
  useEffect(() => {
    if (open) {
      fetch("http://localhost:8080/auth/inventory")
        .then((response) => response.json())
        .then((data) => {
          if (data && data.length > 0) {
            const lastItem = data[data.length - 1]
            const currentId = parseInt(lastItem.id)
            setLastId((currentId + 1).toString())
          }
        })
        .catch((error) => {
          console.error("Error fetching last ID:", error)
        })
    }
  }, [open])

  const validateForm = () => {
    const errors: string[] = []

    if (!product_id.trim()) {
      errors.push("Product ID is required")
    }
    if (!name.trim()) {
      errors.push("Name is required")
    }
    if (!category) {
      errors.push("Category is required")
    }
    if (!currentStock.trim()) {
      errors.push("Current stock is required")
    } else if (isNaN(Number(currentStock)) || Number(currentStock) < 0) {
      errors.push("Current stock must be a positive number")
    }
    if (!minStock.trim()) {
      errors.push("Minimum stock is required")
    } else if (isNaN(Number(minStock)) || Number(minStock) < 0) {
      errors.push("Minimum stock must be a positive number")
    }
    if (!unit) {
      errors.push("Unit is required")
    }
    if (!supplier.trim()) {
      errors.push("Supplier is required")
    }

    return errors
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const errors = validateForm()
    if (errors.length > 0) {
      toast({
        title: "Validation Error",
        description: errors.join("\n"),
        variant: "destructive",
      })
      return
    }

    const newItem: InventoryItem = {
      id: id || lastId,
      product_id: product_id,
      name,
      category,
      currentStock: Number(currentStock),
      minStock: Number(minStock),
      unit,
      supplier,
      lastOrderDate,
    }

    try {
      const response = await fetch("http://localhost:8080/auth/inventory", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newItem),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || "Failed to add item")
    }

    onAddItem(newItem)
      onOpenChange(false)
    toast({
        title: "Success",
        description: "Item added successfully",
      variant: "success",
    })
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to add item",
        variant: "destructive",
      })
    }
  }

  const resetForm = () => {
    setId("")
    setProductId("")
    setName("")
    setCategory("")
    setCurrentStock("")
    setMinStock("")
    setUnit("")
    setSupplier("")
    setLastOrderDate(new Date().toISOString().split("T")[0])
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Add Inventory Item</DialogTitle>
            <DialogDescription>Add a new item to your inventory. Click save when you're done.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="id" className="text-right">
                ID
              </Label>
              <Input
                id="id"
                placeholder="Auto-generated if empty"
                className="col-span-3"
                value={id}
                onChange={(e) => setId(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="product_id" className="text-right">
                Product ID
              </Label>
              <Input
                id="product_id"
                placeholder="Product ID"
                className="col-span-3"
                value={product_id}
                onChange={(e) => setProductId(e.target.value)}
                required
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">
                Name
              </Label>
              <Input
                id="name"
                placeholder="Item name"
                className="col-span-3"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="category" className="text-right">
                Category
              </Label>
              <Select value={category} onValueChange={setCategory} required>
                <SelectTrigger id="category" className="col-span-3">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PVC Profile">PVC Profile</SelectItem>
                  <SelectItem value="Hardware">Hardware</SelectItem>
                  <SelectItem value="Glass">Glass</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="currentStock" className="text-right">
                Current Stock
              </Label>
              <Input
                id="currentStock"
                type="number"
                min="0"
                placeholder="Current quantity"
                className="col-span-3"
                value={currentStock}
                onChange={(e) => setCurrentStock(e.target.value)}
                required
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="minStock" className="text-right">
                Min. Stock
              </Label>
              <Input
                id="minStock"
                type="number"
                min="0"
                placeholder="Minimum quantity"
                className="col-span-3"
                value={minStock}
                onChange={(e) => setMinStock(e.target.value)}
                required
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="unit" className="text-right">
                Unit
              </Label>
              <Select value={unit} onValueChange={setUnit} required>
                <SelectTrigger id="unit" className="col-span-3">
                  <SelectValue placeholder="Select unit" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="meters">Meters</SelectItem>
                  <SelectItem value="pieces">Pieces</SelectItem>
                  <SelectItem value="sets">Sets</SelectItem>
                  <SelectItem value="pairs">Pairs</SelectItem>
                  <SelectItem value="sq.m">Square Meters</SelectItem>
                  <SelectItem value="tubes">Tubes</SelectItem>
                  <SelectItem value="boxes">Boxes</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="supplier" className="text-right">
                Supplier
              </Label>
              <Input
                id="supplier"
                placeholder="Supplier name"
                className="col-span-3"
                value={supplier}
                onChange={(e) => setSupplier(e.target.value)}
                required
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit">Save Item</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
