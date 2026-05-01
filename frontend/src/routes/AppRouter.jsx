import React, { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import CustomerLayout from "../layouts/CustomerLayout";
import SellerLayout from "../layouts/SellerLayout";
import AdminLayout from "../layouts/AdminLayout";
import { CircularProgress, Box } from "@mui/material";

// Lazy load all pages for better performance
// Customer Pages
const HomePage = lazy(() => import("../pages/customer/HomePage"));
const ProductListPage = lazy(() => import("../pages/customer/ProductListPage"));
const ProductDetailPage = lazy(() => import("../pages/customer/ProductDetailPage"));
const CartPage = lazy(() => import("../pages/customer/CartPage"));
const CheckoutPage = lazy(() => import("../pages/customer/CheckoutPage"));
const OrderHistoryPage = lazy(() => import("../pages/customer/OrderHistoryPage"));
const OrderDetailPage = lazy(() => import("../pages/customer/OrderDetailPage"));
const WishlistPage = lazy(() => import("../pages/customer/WishlistPage"));
const ProfilePage = lazy(() => import("../pages/customer/ProfilePage"));
const LoginPage = lazy(() => import("../pages/customer/LoginPage"));
const RegisterPage = lazy(() => import("../pages/customer/RegisterPage"));
const ForgotPasswordPage = lazy(() => import("../pages/customer/ForgotPasswordPage"));

// Seller Pages
const SellerDashboard = lazy(() => import("../pages/seller/SellerDashboard"));
const SellerProductList = lazy(() => import("../pages/seller/SellerProductList"));
const AddProductPage = lazy(() => import("../pages/seller/AddProductPage"));
const EditProductPage = lazy(() => import("../pages/seller/EditProductPage"));
const SellerOrderList = lazy(() => import("../pages/seller/SellerOrderList"));
const SellerPayments = lazy(() => import("../pages/seller/SellerPayments"));
const SellerProfile = lazy(() => import("../pages/seller/SellerProfile"));

// Admin Pages
const AdminDashboard = lazy(() => import("../pages/admin/AdminDashboard"));
const AdminSellerManagement = lazy(() => import("../pages/admin/AdminSellerManagement"));
const AdminCouponManagement = lazy(() => import("../pages/admin/AdminCouponManagement"));
const AdminHomepageManagement = lazy(() => import("../pages/admin/AdminHomepageManagement"));
const AdminDealManagement = lazy(() => import("../pages/admin/AdminDealManagement"));
const AdminCategoryManagement = lazy(() => import("../pages/admin/AdminCategoryManagement"));
const AdminUserManagement = lazy(() => import("../pages/admin/AdminUserManagement"));

const PageLoader = () => (
  <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
    <CircularProgress color="primary" size={48} />
  </Box>
);

const AppRouter = () => {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Customer Routes */}
        <Route element={<CustomerLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/products" element={<ProductListPage />} />
          <Route path="/products/:id" element={<ProductDetailPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/cart" element={<ProtectedRoute><CartPage /></ProtectedRoute>} />
          <Route path="/checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
          <Route path="/orders" element={<ProtectedRoute><OrderHistoryPage /></ProtectedRoute>} />
          <Route path="/orders/:id" element={<ProtectedRoute><OrderDetailPage /></ProtectedRoute>} />
          <Route path="/wishlist" element={<ProtectedRoute><WishlistPage /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        </Route>

        {/* Seller Routes — ProtectedRoute renders the Layout which contains <Outlet /> */}
        <Route element={<ProtectedRoute requiredRole="SELLER"><SellerLayout /></ProtectedRoute>}>
          <Route path="/seller/dashboard" element={<SellerDashboard />} />
          <Route path="/seller/products" element={<SellerProductList />} />
          <Route path="/seller/products/add" element={<AddProductPage />} />
          <Route path="/seller/products/edit/:id" element={<EditProductPage />} />
          <Route path="/seller/orders" element={<SellerOrderList />} />
          <Route path="/seller/payments" element={<SellerPayments />} />
          <Route path="/seller/profile" element={<SellerProfile />} />
        </Route>

        {/* Admin Routes — same pattern */}
        <Route element={<ProtectedRoute requiredRole="ADMIN"><AdminLayout /></ProtectedRoute>}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/sellers" element={<AdminSellerManagement />} />
          <Route path="/admin/coupons" element={<AdminCouponManagement />} />
          <Route path="/admin/homepage" element={<AdminHomepageManagement />} />
          <Route path="/admin/deals" element={<AdminDealManagement />} />
          <Route path="/admin/categories" element={<AdminCategoryManagement />} />
          <Route path="/admin/users" element={<AdminUserManagement />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
};

export default AppRouter;
