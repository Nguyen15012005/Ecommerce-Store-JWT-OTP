import api from "./axiosConfig";

export const cartApi = {
  getCart: () => api.get("/api/cart"),
  addToCart: (data) => api.put("/api/cart/add", data),
  updateCartItem: (cartItemId, data) => api.put(`/api/cart/items/${cartItemId}`, data),
  removeCartItem: (cartItemId) => api.delete(`/api/cart/items/${cartItemId}`),
  clearCart: () => api.delete("/api/cart/clear"),
  applyCoupon: (couponCode) => api.post("/api/cart/coupon", { couponCode }),
  removeCoupon: () => api.delete("/api/cart/coupon"),
};
