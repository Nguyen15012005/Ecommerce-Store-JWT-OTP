import React from "react";
import { Box, Typography, Button } from "@mui/material";
import { SearchOff, ShoppingCartOutlined, FavoriteBorder, Inbox, ErrorOutlined } from "@mui/icons-material";

const iconMap = {
  search: SearchOff,
  cart: ShoppingCartOutlined,
  wishlist: FavoriteBorder,
  order: Inbox,
  error: ErrorOutlined,
  default: Inbox,
};

const EmptyState = ({
  type = "default",
  title = "Không có dữ liệu",
  description,
  actionLabel,
  onAction,
  icon: CustomIcon,
}) => {
  const Icon = CustomIcon || iconMap[type] || iconMap.default;

  return (
    <Box
      sx={{
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        py: 8, px: 2, textAlign: "center",
      }}
    >
      <Box
        sx={{
          width: 80, height: 80, borderRadius: "50%",
          bgcolor: type === "error" ? "rgba(229,57,53,0.08)" : "rgba(0,0,0,0.04)",
          display: "flex", alignItems: "center", justifyContent: "center", mb: 2,
        }}
      >
        <Icon sx={{ fontSize: 40, color: type === "error" ? "error.main" : "text.disabled" }} />
      </Box>
      <Typography variant="h6" fontWeight={700} color="text.primary" mb={0.5}>
        {title}
      </Typography>
      {description && (
        <Typography variant="body2" color="text.secondary" maxWidth={320} mb={3}>
          {description}
        </Typography>
      )}
      {actionLabel && onAction && (
        <Button variant="contained" color="primary" onClick={onAction} sx={{ mt: description ? 0 : 2 }}>
          {actionLabel}
        </Button>
      )}
    </Box>
  );
};

export default EmptyState;
