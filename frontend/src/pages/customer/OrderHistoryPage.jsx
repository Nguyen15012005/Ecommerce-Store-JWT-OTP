import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Box, Container, Typography, Tabs, Tab, Paper, Button,
  Grid, Chip, Divider,
} from "@mui/material";
import { fetchMyOrdersThunk, cancelOrderThunk } from "../../features/order/orderSlice";
import OrderStatusBadge from "../../components/common/OrderStatusBadge";
import EmptyState from "../../components/common/EmptyState";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import { TableSkeleton } from "../../components/common/LoadingSkeleton";

const formatPrice = (p) => p?.toLocaleString("vi-VN", { style: "currency", currency: "VND" }) || "0 ₫";
const statusTabs = ["ALL", "PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"];
const statusLabels = { ALL: "Tất cả", PENDING: "Chờ xác nhận", CONFIRMED: "Đã xác nhận", SHIPPED: "Đang giao", DELIVERED: "Hoàn thành", CANCELLED: "Đã hủy" };

const OrderHistoryPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { orders, loading } = useSelector((s) => s.order);
  const [tab, setTab] = useState(0);
  const [cancelId, setCancelId] = useState(null);

  useEffect(() => { dispatch(fetchMyOrdersThunk()); }, [dispatch]);

  const filtered = tab === 0 ? orders : orders.filter((o) => o.orderStatus === statusTabs[tab]);

  return (
    <Container maxWidth="md" sx={{ py: 3 }}>
      <Typography variant="h5" fontWeight={800} mb={3}>Đơn hàng của tôi</Typography>

      <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable" scrollButtons="auto"
        sx={{ borderBottom: 1, borderColor: "divider", mb: 3 }}>
        {statusTabs.map((s, i) => (
          <Tab key={s} label={statusLabels[s]}
            icon={<Chip label={i === 0 ? orders.length : orders.filter((o) => o.orderStatus === s).length} size="small" color={tab === i ? "primary" : "default"} />}
            iconPosition="end" />
        ))}
      </Tabs>

      {loading ? <TableSkeleton rows={3} cols={4} /> :
        filtered.length === 0 ? (
          <EmptyState type="order" title="Không có đơn hàng nào" description="Bạn chưa có đơn hàng nào trong mục này"
            actionLabel="Mua sắm ngay" onAction={() => navigate("/products")} />
        ) : (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {filtered.map((order) => (
              <Paper key={order.id} elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3, overflow: "hidden" }}>
                <Box sx={{ px: 2.5, py: 1.5, bgcolor: "#FAFAFA", borderBottom: "1px solid", borderColor: "divider", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Typography variant="body2" color="text.secondary">
                    Đơn hàng #{order.id} · {new Date(order.orderDate || order.createdAt).toLocaleDateString("vi-VN")}
                  </Typography>
                  <OrderStatusBadge status={order.orderStatus} />
                </Box>
                <Box sx={{ p: 2.5 }}>
                  {order.orderItems?.slice(0, 2).map((item, i) => (
                    <Box key={i} sx={{ display: "flex", gap: 2, mb: 1.5 }}>
                      <Box component="img" src={item.product?.images?.[0] || "https://via.placeholder.com/60"} alt=""
                        sx={{ width: 56, height: 56, objectFit: "cover", borderRadius: 1.5, border: "1px solid", borderColor: "divider", flexShrink: 0 }} />
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography variant="body2" fontWeight={600} noWrap>{item.product?.title}</Typography>
                        <Typography variant="caption" color="text.secondary">x{item.quantity} · {formatPrice(item.sellingPrice)}</Typography>
                      </Box>
                    </Box>
                  ))}
                  {order.orderItems?.length > 2 && (
                    <Typography variant="caption" color="text.secondary">+{order.orderItems.length - 2} sản phẩm khác</Typography>
                  )}
                  <Divider sx={{ my: 1.5 }} />
                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 1 }}>
                    <Typography variant="subtitle2" fontWeight={700}>
                      Tổng: <Box component="span" color="primary.main">{formatPrice(order.totalSellingPrice || order.totalPrice)}</Box>
                    </Typography>
                    <Box sx={{ display: "flex", gap: 1 }}>
                      {order.orderStatus === "PENDING" && (
                        <Button size="small" color="error" variant="outlined" onClick={() => setCancelId(order.id)}>Hủy đơn</Button>
                      )}
                      <Button size="small" variant="contained" component={Link} to={`/orders/${order.id}`}>
                        Xem chi tiết
                      </Button>
                    </Box>
                  </Box>
                </Box>
              </Paper>
            ))}
          </Box>
        )
      }

      <ConfirmDialog
        open={Boolean(cancelId)}
        onClose={() => setCancelId(null)}
        onConfirm={() => { dispatch(cancelOrderThunk(cancelId)); setCancelId(null); }}
        title="Hủy đơn hàng"
        message="Bạn có chắc muốn hủy đơn hàng này? Hành động này không thể hoàn tác."
        confirmText="Hủy đơn"
      />
    </Container>
  );
};

export default OrderHistoryPage;
