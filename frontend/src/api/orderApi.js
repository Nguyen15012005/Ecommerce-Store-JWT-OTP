import api from "./axiosConfig";

export const orderApi = {
  placeOrder: (data) => api.post("/api/orders", data),
  getMyOrders: (params) => api.get("/api/orders/user", { params }),
  getOrderById: (id) => api.get(`/api/orders/${id}`),
  cancelOrder: (id) => api.put(`/api/orders/${id}/cancel`),
  getOrderStatus: (id) => api.get(`/api/orders/${id}/status`),
};

export const sellerOrderApi = {
  getSellerOrders: (params) => api.get("/api/seller/orders", { params }),
  confirmOrder: (id) => api.put(`/api/seller/orders/${id}/confirm`),
  shipOrder: (id) => api.put(`/api/seller/orders/${id}/ship`),
  cancelOrderSeller: (id) => api.put(`/api/seller/orders/${id}/cancel`),
};

export const adminOrderApi = {
  getAllOrders: (params) => api.get("/api/admin/orders", { params }),
};
