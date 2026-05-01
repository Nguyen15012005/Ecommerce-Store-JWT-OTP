/**
 * Format VND currency
 */
export const formatPrice = (price) =>
  price?.toLocaleString("vi-VN", { style: "currency", currency: "VND" }) || "0 ₫";

/**
 * Format price compact (M/K)
 */
export const formatPriceCompact = (price) => {
  if (!price) return "0đ";
  if (price >= 1000000) return (price / 1000000).toFixed(1) + "M";
  if (price >= 1000) return (price / 1000).toFixed(0) + "K";
  return price.toLocaleString("vi") + "đ";
};

/**
 * Format date Vietnamese locale
 */
export const formatDate = (date, options = {}) => {
  if (!date) return "";
  return new Date(date).toLocaleDateString("vi-VN", options);
};

/**
 * Format datetime Vietnamese locale
 */
export const formatDateTime = (date) => {
  if (!date) return "";
  return new Date(date).toLocaleString("vi-VN");
};

/**
 * Calculate discount percent
 */
export const calcDiscount = (mrp, selling) => {
  if (!mrp || !selling || mrp <= selling) return 0;
  return Math.round((1 - selling / mrp) * 100);
};

/**
 * Truncate text
 */
export const truncate = (text, maxLen = 100) => {
  if (!text) return "";
  return text.length > maxLen ? text.substring(0, maxLen) + "..." : text;
};

/**
 * Get initials from name
 */
export const getInitials = (name) => {
  if (!name) return "?";
  return name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
};

/**
 * Parse JWT token payload
 */
export const parseJwt = (token) => {
  try {
    return JSON.parse(atob(token.split(".")[1]));
  } catch {
    return null;
  }
};

/**
 * Check if JWT token is expired
 */
export const isTokenExpired = (token) => {
  const payload = parseJwt(token);
  if (!payload?.exp) return true;
  return Date.now() >= payload.exp * 1000;
};

/**
 * Debounce utility
 */
export const debounce = (fn, delay) => {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
};

/**
 * Role check helpers
 */
export const isAdmin = (user) =>
  user?.role === "ADMIN" || user?.role === "ROLE_ADMIN";

export const isSeller = (user) =>
  user?.role === "SELLER" || user?.role === "ROLE_SELLER";

export const isCustomer = (user) =>
  user?.role === "CUSTOMER" || user?.role === "ROLE_USER" || (!isAdmin(user) && !isSeller(user));
