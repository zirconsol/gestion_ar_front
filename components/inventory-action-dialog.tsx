"use client"

import React from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Package, Plus, RotateCcw } from "lucide-react"

type InventoryActionDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSelectAction: (action: "add" | "restock") => void
}

export function InventoryActionDialog({ open, onOpenChange, onSelectAction }: InventoryActionDialogProps) {
  const handleAction = (action: "add" | "restock") => {
    onSelectAction(action)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>¿Qué acción deseas realizar?</DialogTitle>
          <DialogDescription>
            Selecciona si quieres agregar un nuevo producto al inventario o hacer restock de un producto existente.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-1 gap-4">
            <Button
              variant="outline"
              className="group h-20 flex flex-col items-center justify-center gap-2 hover:bg-green-600 hover:border-green-600 hover:text-white"
              onClick={() => handleAction("add")}
            >
              <Package className="h-8 w-8 text-green-600 group-hover:text-white" />
              <div className="text-center">
                <div className="font-semibold">Agregar Nuevo Producto</div>
                <div className="text-sm text-muted-foreground group-hover:text-green-100">Crear un nuevo item en el inventario</div>
              </div>
            </Button>
            <Button
              variant="outline"
              className="group h-20 flex flex-col items-center justify-center gap-2 hover:bg-blue-600 hover:border-blue-600 hover:text-white"
              onClick={() => handleAction("restock")}
            >
              <RotateCcw className="h-8 w-8 text-blue-600 group-hover:text-white" />
              <div className="text-center">
                <div className="font-semibold">Restock de Producto</div>
                <div className="text-sm text-muted-foreground group-hover:text-blue-100">Aumentar stock de un producto existente</div>
              </div>
            </Button>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
