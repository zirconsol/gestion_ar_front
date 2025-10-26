import apiClient, { handleApiResponse, handleApiError } from '@/lib/api-client'
import {
  Order,
  CreateOrderRequest,
  UpdateOrderRequest,
  OrderItem,
  OrderSummary,
  OrderSearchParams,
  PaginatedResponse
} from '@/types/orders'

// Servicios para órdenes de producción
export const ordersApi = {
  // Crear nueva orden
  createOrder: async (orderData: CreateOrderRequest): Promise<Order> => {
    try {
      const response = await apiClient.post('/auth/orders', orderData)
      return handleApiResponse(response)
    } catch (error) {
      throw new Error(handleApiError(error))
    }
  },

  // Obtener todas las órdenes
  getOrders: async (params?: OrderSearchParams): Promise<PaginatedResponse<Order>> => {
    try {
      const response = await apiClient.get('/auth/orders', { params })
      return handleApiResponse(response)
    } catch (error) {
      throw new Error(handleApiError(error))
    }
  },

  // Obtener una orden específica
  getOrder: async (id: string): Promise<Order> => {
    try {
      const response = await apiClient.get(`/auth/orders/${id}`)
      return handleApiResponse(response)
    } catch (error) {
      throw new Error(handleApiError(error))
    }
  },

  // Actualizar una orden
  updateOrder: async (id: string, orderData: UpdateOrderRequest): Promise<Order> => {
    try {
      const response = await apiClient.put(`/auth/orders/${id}`, orderData)
      return handleApiResponse(response)
    } catch (error) {
      throw new Error(handleApiError(error))
    }
  },

  // Eliminar una orden
  deleteOrder: async (id: string): Promise<void> => {
    try {
      await apiClient.delete(`/auth/orders/${id}`)
    } catch (error) {
      throw new Error(handleApiError(error))
    }
  },

  // Obtener resumen de la orden
  getOrderSummary: async (id: string): Promise<OrderSummary> => {
    try {
      const response = await apiClient.get(`/auth/orders/${id}/summary`)
      return handleApiResponse(response)
    } catch (error) {
      throw new Error(handleApiError(error))
    }
  }
}

// Servicios para ítems de órdenes
export const orderItemsApi = {
  // Reemplazar todos los ítems de una orden
  replaceItems: async (orderId: string, items: Omit<OrderItem, 'id' | 'totalPrice'>[]): Promise<OrderItem[]> => {
    try {
      const response = await apiClient.post(`/auth/orders/${orderId}/items`, items)
      return handleApiResponse(response)
    } catch (error) {
      throw new Error(handleApiError(error))
    }
  },

  // Obtener ítems de una orden
  getItems: async (orderId: string): Promise<OrderItem[]> => {
    try {
      const response = await apiClient.get(`/auth/orders/${orderId}/items`)
      return handleApiResponse(response)
    } catch (error) {
      throw new Error(handleApiError(error))
    }
  },

  // Eliminar todos los ítems de una orden
  deleteAllItems: async (orderId: string): Promise<void> => {
    try {
      await apiClient.delete(`/auth/orders/${orderId}/items`)
    } catch (error) {
      throw new Error(handleApiError(error))
    }
  }
}

// Servicios para flujo de estados
export const orderStatusApi = {
  // Confirmar orden (DRAFT -> SCHEDULED)
  confirmOrder: async (id: string): Promise<Order> => {
    try {
      const response = await apiClient.post(`/auth/orders/${id}/confirm`)
      return handleApiResponse(response)
    } catch (error) {
      throw new Error(handleApiError(error))
    }
  },

  // Iniciar producción (SCHEDULED -> IN_PROGRESS)
  startOrder: async (id: string): Promise<Order> => {
    try {
      const response = await apiClient.post(`/auth/orders/${id}/start`)
      return handleApiResponse(response)
    } catch (error) {
      throw new Error(handleApiError(error))
    }
  },

  // Finalizar producción (IN_PROGRESS -> FOR_DELIVERY)
  finishOrder: async (id: string): Promise<Order> => {
    try {
      const response = await apiClient.post(`/auth/orders/${id}/finish`)
      return handleApiResponse(response)
    } catch (error) {
      throw new Error(handleApiError(error))
    }
  },

  // Entregar orden (FOR_DELIVERY -> COMPLETED)
  deliverOrder: async (id: string): Promise<Order> => {
    try {
      const response = await apiClient.post(`/auth/orders/${id}/deliver`)
      return handleApiResponse(response)
    } catch (error) {
      throw new Error(handleApiError(error))
    }
  }
}
