import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ordersApi, orderItemsApi, orderStatusApi } from '@/lib/api/orders-api'
import {
  Order,
  CreateOrderRequest,
  UpdateOrderRequest,
  OrderItem,
  OrderSummary,
  OrderSearchParams
} from '@/types/orders'

// Query keys para React Query
export const orderKeys = {
  all: ['orders'] as const,
  lists: () => [...orderKeys.all, 'list'] as const,
  list: (params?: OrderSearchParams) => [...orderKeys.lists(), params] as const,
  details: () => [...orderKeys.all, 'detail'] as const,
  detail: (id: string) => [...orderKeys.details(), id] as const,
  summary: (id: string) => [...orderKeys.detail(id), 'summary'] as const,
  items: (id: string) => [...orderKeys.detail(id), 'items'] as const,
}

// Hooks para órdenes
export const useOrders = (params?: OrderSearchParams) => {
  return useQuery({
    queryKey: orderKeys.list(params),
    queryFn: () => ordersApi.getOrders(params),
    staleTime: 5 * 60 * 1000, // 5 minutos
  })
}

export const useOrder = (id: string) => {
  return useQuery({
    queryKey: orderKeys.detail(id),
    queryFn: () => ordersApi.getOrder(id),
    enabled: !!id,
  })
}

export const useOrderSummary = (id: string) => {
  return useQuery({
    queryKey: orderKeys.summary(id),
    queryFn: () => ordersApi.getOrderSummary(id),
    enabled: !!id,
  })
}

// Mutaciones para órdenes
export const useCreateOrder = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ordersApi.createOrder,
    onSuccess: () => {
      // Invalidar la lista de órdenes para refrescar
      queryClient.invalidateQueries({ queryKey: orderKeys.lists() })
    },
  })
}

export const useUpdateOrder = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateOrderRequest }) =>
      ordersApi.updateOrder(id, data),
    onSuccess: (data) => {
      // Actualizar la orden específica en el cache
      queryClient.setQueryData(orderKeys.detail(data.id), data)
      // Invalidar la lista para refrescar
      queryClient.invalidateQueries({ queryKey: orderKeys.lists() })
    },
  })
}

export const useDeleteOrder = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ordersApi.deleteOrder,
    onSuccess: (_, orderId) => {
      // Remover la orden del cache
      queryClient.removeQueries({ queryKey: orderKeys.detail(orderId) })
      // Invalidar la lista
      queryClient.invalidateQueries({ queryKey: orderKeys.lists() })
    },
  })
}

// Hooks para ítems de órdenes
export const useOrderItems = (orderId: string) => {
  return useQuery({
    queryKey: orderKeys.items(orderId),
    queryFn: () => orderItemsApi.getItems(orderId),
    enabled: !!orderId,
  })
}

export const useReplaceOrderItems = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ orderId, items }: { orderId: string; items: Omit<OrderItem, 'id' | 'totalPrice'>[] }) =>
      orderItemsApi.replaceItems(orderId, items),
    onSuccess: (_, { orderId }) => {
      // Invalidar los ítems de la orden
      queryClient.invalidateQueries({ queryKey: orderKeys.items(orderId) })
      // Invalidar el resumen de la orden
      queryClient.invalidateQueries({ queryKey: orderKeys.summary(orderId) })
      // Invalidar la orden completa
      queryClient.invalidateQueries({ queryKey: orderKeys.detail(orderId) })
    },
  })
}

export const useDeleteAllOrderItems = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: orderItemsApi.deleteAllItems,
    onSuccess: (_, orderId) => {
      // Invalidar los ítems de la orden
      queryClient.invalidateQueries({ queryKey: orderKeys.items(orderId) })
      // Invalidar el resumen de la orden
      queryClient.invalidateQueries({ queryKey: orderKeys.summary(orderId) })
      // Invalidar la orden completa
      queryClient.invalidateQueries({ queryKey: orderKeys.detail(orderId) })
    },
  })
}

// Hooks para flujo de estados
export const useConfirmOrder = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: orderStatusApi.confirmOrder,
    onSuccess: (data) => {
      // Actualizar la orden en el cache
      queryClient.setQueryData(orderKeys.detail(data.id), data)
      // Invalidar la lista
      queryClient.invalidateQueries({ queryKey: orderKeys.lists() })
    },
  })
}

export const useStartOrder = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: orderStatusApi.startOrder,
    onSuccess: (data) => {
      queryClient.setQueryData(orderKeys.detail(data.id), data)
      queryClient.invalidateQueries({ queryKey: orderKeys.lists() })
    },
  })
}

export const useFinishOrder = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: orderStatusApi.finishOrder,
    onSuccess: (data) => {
      queryClient.setQueryData(orderKeys.detail(data.id), data)
      queryClient.invalidateQueries({ queryKey: orderKeys.lists() })
    },
  })
}

export const useDeliverOrder = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: orderStatusApi.deliverOrder,
    onSuccess: (data) => {
      queryClient.setQueryData(orderKeys.detail(data.id), data)
      queryClient.invalidateQueries({ queryKey: orderKeys.lists() })
    },
  })
}

// Hook combinado para todas las acciones de estado
export const useOrderStatusActions = () => {
  const confirmOrder = useConfirmOrder()
  const startOrder = useStartOrder()
  const finishOrder = useFinishOrder()
  const deliverOrder = useDeliverOrder()

  return {
    confirmOrder: confirmOrder.mutate,
    startOrder: startOrder.mutate,
    finishOrder: finishOrder.mutate,
    deliverOrder: deliverOrder.mutate,
    isLoading: confirmOrder.isPending || startOrder.isPending || finishOrder.isPending || deliverOrder.isPending,
  }
}
