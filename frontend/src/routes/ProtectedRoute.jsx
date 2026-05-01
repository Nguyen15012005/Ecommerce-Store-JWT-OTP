import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

// Normalize role: strip "ROLE_" prefix for comparison
const normalizeRole = (role) => role?.replace(/^ROLE_/, "") || "";

const ProtectedRoute = ({ children, requiredRole }) => {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const userRole = normalizeRole(user?.role);

  if (requiredRole && userRole !== requiredRole) {
    // Redirect to their actual dashboard
    if (userRole === "ADMIN") return <Navigate to="/admin/dashboard" replace />;
    if (userRole === "SELLER") return <Navigate to="/seller/dashboard" replace />;
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
