import { useQuery } from '@tanstack/react-query';
import { orderService } from '../servers/orderService';
import type { OrdersQueryParams } from '../types/order.types';

export const ORDER_QUERY_KEYS = {
  list: (params: OrdersQueryParams) => ['orders', params] as const,
};

export const useOrdersQuery = (params: OrdersQueryParams) => {
  return useQuery({
    queryKey: ORDER_QUERY_KEYS.list(params),
    queryFn: () => orderService.getOrders(params),
    select: (res) => res.data,
  });
};
