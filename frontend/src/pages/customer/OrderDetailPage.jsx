import React, { useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Box, Container, Typography, Paper, Grid, Divider, Button, Stepper, Step, StepLabel, Chip } from "@mui/material";
import { ArrowBack, LocalShipping, CheckCircle, AccessTime, Cancel } from "@mui/icons-material";
import { fetchOrderDetailThunk } from "../../features/order/orderSlice";
import OrderStatusBadge from "../../components/common/OrderStatusBadge";
import { DetailSkeleton } from "../../components/common/LoadingSkeleton";

const formatPrice = (p) => p?.toLocaleString("vi-VN", { style: "currency", currency: "VND" }) || "0 ₫";

const orderSteps = ["Chờ xác nhận", "Đã xác nhận", "Đang giao hàng", "Đã giao hàng"];
const stepStatuses = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED"];

const OrderDetailPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentOrder: order, loading } = useSelector((s) => s.order);

  useEffect(() => { dispatch(fetchOrderDetailThunk(id)); }, [id, dispatch]);

  if (loading || !order) return <Container maxWidth="md" sx={{ py: 4 }}><DetailSkeleton /></Container>;

  const activeStep = stepStatuses.indexOf(order.orderStatus);

  return (
    <Container maxWidth="md" sx={{ py: 3 }}>
      <Button startIcon={<ArrowBack />} onClick={() => navigate("/orders")} sx={{ mb: 2 }}>
        Quay lại đơn hàng
      </Button>

      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <Typography variant="h5" fontWeight={800}>Chi tiết đơn hàng #{order.id}</Typography>
        <OrderStatusBadge status={order.orderStatus} size="medium" />
      </Box>

      {/* Order Progress */}
      {order.orderStatus !== "CANCELLED" && (
        <Paper elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3, p: 3, mb: 3 }}>
          <Stepper activeStep={activeStep} alternativeLabel>
            {orderSteps.map((label) => (
              <Step key={label}><StepLabel>{label}</StepLabel></Step>
            ))}
          </Stepper>
        </Paper>
      )}

      <Grid container spacing={3}>
        <Grid item xs={12} md={7}>
          {/* Products */}
          <Paper elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3, overflow: "hidden", mb: 2 }}>
            <Box sx={{ px: 2.5, py: 1.5, bgcolor: "#FAFAFA", borderBottom: "1px solid", borderColor: "divider" }}>
              <Typography variant="subtitle2" fontWeight={700}>Sản phẩm đã đặt</Typography>
            </Box>
            {order.orderItems?.map((item, i) => (
              <Box key={i}>
                <Box sx={{ p: 2.5, display: "flex", gap: 2 }}>
                  <Box component="img" src={item.product?.images?.[0]} alt=""
                    sx={{ width: 72, height: 72, objectFit: "cover", borderRadius: 2, border: "1px solid", borderColor: "divider", flexShrink: 0 }} />
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="body2" fontWeight={600}>{item.product?.title}</Typography>
                    <Typography variant="caption" color="text.secondary" display="block">Số lượng: {item.quantity}</Typography>
                    <Box sx={{ display: "flex", justifyContent: "space-between", mt: 0.5 }}>
                      <Typography variant="caption" color="text.secondary">{formatPrice(item.sellingPrice)} / cái</Typography>
                      <Typography variant="body2" fontWeight={700}>{formatPrice(item.sellingPrice * item.quantity)}</Typography>
                    </Box>
                  </Box>
                </Box>
                {i < order.orderItems.length - 1 && <Divider />}
              </Box>
            ))}
          </Paper>
        </Grid>

        <Grid item xs={12} md={5}>
          {/* Delivery Info */}
          <Paper elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3, p: 2.5, mb: 2 }}>
            <Typography variant="subtitle2" fontWeight={700} mb={1.5}><LocalShipping sx={{ mr: 1, verticalAlign: "middle", color: "primary.main" }} />Địa chỉ giao hàng</Typography>
            <Typography variant="body2" fontWeight={600}>{order.shippingAddress?.fullName}</Typography>
            <Typography variant="body2" color="text.secondary">{order.shippingAddress?.phone}</Typography>
            <Typography variant="body2" color="text.secondary">{order.shippingAddress?.address}, {order.shippingAddress?.city}</Typography>
          </Paper>

          {/* Payment Summary */}
          <Paper elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3, p: 2.5 }}>
            <Typography variant="subtitle2" fontWeight={700} mb={1.5}>Tóm tắt thanh toán</Typography>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography variant="body2" color="text.secondary">Tạm tính:</Typography>
                <Typography variant="body2">{formatPrice(order.totalMrpPrice)}</Typography>
              </Box>
              {order.discount > 0 && (
                <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                  <Typography variant="body2" color="success.main">Giảm giá:</Typography>
                  <Typography variant="body2" color="success.main">-{formatPrice(order.discount)}</Typography>
                </Box>
              )}
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography variant="body2" color="text.secondary">Vận chuyển:</Typography>
                <Typography variant="body2" color="success.main">Miễn phí</Typography>
              </Box>
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography variant="body2" color="text.secondary">Thanh toán:</Typography>
                <Chip label={order.paymentMethod || "COD"} size="small" />
              </Box>
            </Box>
            <Divider sx={{ my: 1.5 }} />
            <Box sx={{ display: "flex", justifyContent: "space-between" }}>
              <Typography variant="subtitle2" fontWeight={700}>Tổng cộng:</Typography>
              <Typography variant="h6" fontWeight={800} color="primary.main">{formatPrice(order.totalSellingPrice || order.totalPrice)}</Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default OrderDetailPage;
