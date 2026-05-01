import api from "./axiosConfig";

export const adminApi = {
  getDashboard: () => api.get("/api/admin/dashboard"),
  getRevenueChart: (params) => api.get("/api/admin/revenue", { params }),
  // Sellers
  getAllSellers: (params) => api.get("/api/admin/sellers", { params }),
  approveSeller: (id) => api.put(`/api/admin/sellers/${id}/approve`),
  blockSeller: (id) => api.put(`/api/admin/sellers/${id}/block`),
  unblockSeller: (id) => api.put(`/api/admin/sellers/${id}/unblock`),
  getSellerDetail: (id) => api.get(`/api/admin/sellers/${id}`),
  // Coupons
  getAllCoupons: () => api.get("/api/admin/coupons"),
  createCoupon: (data) => api.post("/api/admin/coupons", data),
  updateCoupon: (id, data) => api.put(`/api/admin/coupons/${id}`, data),
  deleteCoupon: (id) => api.delete(`/api/admin/coupons/${id}`),
  // Homepage
  getBanners: () => api.get("/api/admin/banners"),
  uploadBanner: (formData) =>
    api.post("/api/admin/banners", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  deleteBanner: (id) => api.delete(`/api/admin/banners/${id}`),
  // Deals
  getDeals: () => api.get("/api/admin/deals"),
  createDeal: (data) => api.post("/api/admin/deals", data),
  updateDeal: (id, data) => api.put(`/api/admin/deals/${id}`, data),
  deleteDeal: (id) => api.delete(`/api/admin/deals/${id}`),
  // Categories
  getCategories: () => api.get("/api/admin/categories"),
  createCategory: (data) => api.post("/api/admin/categories", data),
  updateCategory: (id, data) => api.put(`/api/admin/categories/${id}`, data),
  deleteCategory: (id) => api.delete(`/api/admin/categories/${id}`),
  // Users
  getAllUsers: (params) => api.get("/api/admin/users", { params }),
  blockUser: (id) => api.put(`/api/admin/users/${id}/block`),
  unblockUser: (id) => api.put(`/api/admin/users/${id}/unblock`),
};
