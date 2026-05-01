import api from "./axiosConfig";

export const productApi = {
  getProducts: (params) => api.get("/api/products", { params }),
  getProductById: (id) => api.get(`/api/products/${id}`),
  getCategories: () => api.get("/api/categories"),
  getFeaturedProducts: () => api.get("/api/products/featured"),
  getRelatedProducts: (id) => api.get(`/api/products/${id}/related`),
  searchProducts: (query) => api.get("/api/products/search", { params: { q: query } }),
  reviewProduct: (productId, data) => api.post(`/api/products/${productId}/reviews`, data),
  getReviews: (productId) => api.get(`/api/products/${productId}/reviews`),
};

export const sellerProductApi = {
  getMyProducts: (params) => api.get("/api/seller/products", { params }),
  createProduct: (data) => api.post("/api/seller/products", data),
  updateProduct: (id, data) => api.put(`/api/seller/products/${id}`, data),
  deleteProduct: (id) => api.delete(`/api/seller/products/${id}`),
  uploadImages: (formData) =>
    api.post("/api/seller/products/images", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
};
