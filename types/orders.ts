// Tipos para órdenes de producción

export enum OrderStatus {
  DRAFT = "DRAFT",
  SCHEDULED = "SCHEDULED", 
  IN_PROGRESS = "IN_PROGRESS",
  FOR_DELIVERY = "FOR_DELIVERY",
  COMPLETED = "COMPLETED"
}

export interface OrderItem {
  id?: string
  productId: string
  productName: string
  category: string
  quantity: number
  unit: string
  unitPrice: number
  totalPrice: number
  specifications?: string
  notes?: string
}

export interface Order {
  id: string
  orderNumber: string
  customerName: string
  customerEmail?: string
  customerPhone?: string
  status: OrderStatus
  createdAt: string
  updatedAt: string
  scheduledDate?: string
  startedAt?: string
  finishedAt?: string
  deliveredAt?: string
  totalAmount: number
  items: OrderItem[]
  notes?: string
  priority: 'LOW' | 'MEDIUM' | 'HIGH'
}

export interface CreateOrderRequest {
  customerName: string
  customerEmail?: string
  customerPhone?: string
  scheduledDate?: string
  notes?: string
  priority?: 'LOW' | 'MEDIUM' | 'HIGH'
  items: Omit<OrderItem, 'id' | 'totalPrice'>[]
}

export interface UpdateOrderRequest {
  customerName?: string
  customerEmail?: string
  customerPhone?: string
  scheduledDate?: string
  notes?: string
  priority?: 'LOW' | 'MEDIUM' | 'HIGH'
}

export interface OrderSummary {
  orderId: string
  orderNumber: string
  totalItems: number
  totalQuantity: number
  totalAmount: number
  materialsNeeded: {
    category: string
    totalQuantity: number
    unit: string
  }[]
  estimatedProductionTime: number // en horas
  status: OrderStatus
}

export interface OrderStatusUpdate {
  status: OrderStatus
  timestamp: string
  notes?: string
}

// Tipos para respuestas de la API
export interface ApiResponse<T> {
  data: T
  message?: string
  success: boolean
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  size: number
  totalPages: number
}

// Tipos para filtros y búsqueda
export interface OrderFilters {
  status?: OrderStatus[]
  priority?: ('LOW' | 'MEDIUM' | 'HIGH')[]
  dateFrom?: string
  dateTo?: string
  customerName?: string
}

export interface OrderSearchParams {
  page?: number
  size?: number
  sortBy?: 'createdAt' | 'scheduledDate' | 'customerName' | 'totalAmount'
  sortDirection?: 'asc' | 'desc'
  filters?: OrderFilters
}
