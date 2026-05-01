import api from "./axiosConfig";

export const authApi = {
  // Gửi OTP để ĐĂNG NHẬP - backend cần tiền tố "signing_" để validate user tồn tại
  sendLoginOtp: (email) =>
    api.post("/auth/sent/login-signup-otp", {
      email: `signing_${email}`,
      role: "CUSTOMER",
    }),

  // Gửi OTP để ĐĂNG KÝ - không cần tiền tố
  sendSignupOtp: (email) =>
    api.post("/auth/sent/login-signup-otp", {
      email,
      role: "CUSTOMER",
    }),

  login: (data) => api.post("/auth/signing", data),

  register: (data) => api.post("/auth/signup", data),

  forgotPassword: (email) => api.post("/auth/forgot-password", { email }),

  resetPassword: (data) => api.post("/auth/reset-password", data),

  // Profile
  getProfile: () => api.get("/api/user/profile"),

  updateProfile: (data) => api.put("/api/user/profile", data),

  uploadAvatar: (formData) =>
    api.post("/api/user/avatar", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
};

