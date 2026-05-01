import api from "./axiosConfig";

export const sellerApi = {
  getDashboard: () => api.get("/api/seller/dashboard"),
  getRevenueChart: (period) => api.get("/api/seller/revenue", { params: { period } }),
  getTopProducts: () => api.get("/api/seller/top-products"),
  getPayments: (params) => api.get("/api/seller/payments", { params }),
  requestWithdraw: (amount) => api.post("/api/seller/withdraw", { amount }),
  getProfile: () => api.get("/api/seller/profile"),
  updateProfile: (data) => api.put("/api/seller/profile", data),
  register: (data) => api.post("/api/seller/register", data),
};

export const wishlistApi = {
  getWishlist: () => api.get("/api/wishlist"),
  addToWishlist: (productId) => api.post(`/api/wishlist/add/${productId}`),
  removeFromWishlist: (productId) => api.delete(`/api/wishlist/remove/${productId}`),
};
