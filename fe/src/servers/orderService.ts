import api from '../configs/axios';
import type { ApiResponse } from '../types/auth.types';
import type { OrdersQueryParams, OrdersResponseData } from '../types/order.types';

export const orderService = {
  async getOrders(params: OrdersQueryParams) {
    const { data } = await api.get<ApiResponse<OrdersResponseData>>('/orders', {
      params,
    });
    return data;
  },
};
