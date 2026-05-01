import React from "react";
import { Chip } from "@mui/material";

const statusConfig = {
  PENDING:    { label: "Chờ xác nhận", color: "warning" },
  CONFIRMED:  { label: "Đã xác nhận",  color: "info"    },
  SHIPPED:    { label: "Đang giao",    color: "primary"  },
  DELIVERED:  { label: "Đã giao",      color: "success"  },
  CANCELLED:  { label: "Đã hủy",       color: "error"    },
  RETURNING:  { label: "Hoàn hàng",    color: "default"  },
  REFUNDED:   { label: "Hoàn tiền",    color: "default"  },
};

const OrderStatusBadge = ({ status, size = "small" }) => {
  const cfg = statusConfig[status] || { label: status, color: "default" };
  return (
    <Chip
      label={cfg.label}
      color={cfg.color}
      size={size}
      sx={{ fontWeight: 600, borderRadius: "8px" }}
    />
  );
};

export default OrderStatusBadge;
