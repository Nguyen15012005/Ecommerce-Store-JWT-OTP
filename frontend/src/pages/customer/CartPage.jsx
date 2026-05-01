import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Box, Container, Grid, Typography, Button, Paper, Divider,
  IconButton, TextField, Chip, CircularProgress, Alert,
} from "@mui/material";
import { Delete, LocalOffer, ShoppingBag, ArrowForward, Store } from "@mui/icons-material";
import {
  fetchCartThunk, removeCartItemThunk, updateCartItemThunk,
  applyCouponThunk, selectCart, selectCartTotal,
} from "../../features/cart/cartSlice";
import QuantityInput from "../../components/common/QuantityInput";
import EmptyState from "../../components/common/EmptyState";
import { TableSkeleton } from "../../components/common/LoadingSkeleton";

const formatPrice = (p) => p?.toLocaleString("vi-VN", { style: "currency", currency: "VND" }) || "0 ₫";

const CartPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const cart = useSelector(selectCart);
  const total = useSelector(selectCartTotal);
  const { loading, couponLoading } = useSelector((s) => s.cart);

  const [couponCode, setCouponCode] = useState("");

  useEffect(() => { dispatch(fetchCartThunk()); }, [dispatch]);

  // Group items by seller
  const groupedBySeller = React.useMemo(() => {
    if (!cart?.cartItems) return {};
    return cart.cartItems.reduce((acc, item) => {
      const key = item.product?.seller?.sellerName || "Shop";
      if (!acc[key]) acc[key] = [];
      acc[key].push(item);
      return acc;
    }, {});
  }, [cart?.cartItems]);

  const handleApplyCoupon = () => {
    if (couponCode.trim()) dispatch(applyCouponThunk(couponCode.trim()));
  };

  if (loading && !cart) return <Container maxWidth="lg" sx={{ py: 4 }}><TableSkeleton rows={4} cols={4} /></Container>;

  if (!cart?.cartItems?.length) return (
    <Container maxWidth="md" sx={{ py: 6 }}>
      <EmptyState type="cart" title="Giỏ hàng trống" description="Bạn chưa thêm sản phẩm nào vào giỏ hàng"
        actionLabel="Tiếp tục mua sắm" onAction={() => navigate("/products")} />
    </Container>
  );

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Typography variant="h5" fontWeight={800} mb={3}>
        Giỏ hàng ({cart.cartItems.length} sản phẩm)
      </Typography>

      <Grid container spacing={3}>
        {/* Cart Items */}
        <Grid item xs={12} md={8}>
          {Object.entries(groupedBySeller).map(([sellerName, items]) => (
            <Paper key={sellerName} elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3, mb: 2, overflow: "hidden" }}>
              {/* Seller Header */}
              <Box sx={{ px: 2, py: 1.5, bgcolor: "#FAFAFA", borderBottom: "1px solid", borderColor: "divider", display: "flex", alignItems: "center", gap: 1 }}>
                <Store fontSize="small" color="primary" />
                <Typography variant="body2" fontWeight={700} color="primary.main">{sellerName}</Typography>
              </Box>

              {items.map((item, idx) => (
                <Box key={item.id}>
                  <Box sx={{ display: "flex", gap: 2, p: 2, alignItems: "center", flexWrap: "wrap" }}>
                    {/* Image */}
                    <Box component="img"
                      src={item.product?.images?.[0] || "https://via.placeholder.com/80"}
                      alt={item.product?.title}
                      sx={{ width: 80, height: 80, objectFit: "cover", borderRadius: 2, border: "1px solid", borderColor: "divider", flexShrink: 0 }}
                    />
                    {/* Info */}
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="body2" fontWeight={600} noWrap
                        component={Link} to={`/products/${item.product?.id}`}
                        sx={{ textDecoration: "none", color: "text.primary", "&:hover": { color: "primary.main" }, display: "block" }}>
                        {item.product?.title}
                      </Typography>
                      {item.selectedSize && <Chip label={item.selectedSize} size="small" sx={{ mt: 0.5 }} />}
                      <Typography variant="body2" fontWeight={700} color="primary.main" mt={0.5}>
                        {formatPrice(item.sellingPrice || item.product?.sellingPrice)}
                      </Typography>
                    </Box>
                    {/* Qty + Delete */}
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flexShrink: 0 }}>
                      <QuantityInput
                        value={item.quantity}
                        onChange={(qty) => dispatch(updateCartItemThunk({ cartItemId: item.id, quantity: qty }))}
                        min={1}
                      />
                      <Typography variant="body2" fontWeight={700} minWidth={80} textAlign="right">
                        {formatPrice((item.sellingPrice || item.product?.sellingPrice) * item.quantity)}
                      </Typography>
                      <IconButton size="small" color="error"
                        onClick={() => dispatch(removeCartItemThunk(item.id))}
                        sx={{ "&:hover": { bgcolor: "error.light", color: "white" } }}>
                        <Delete fontSize="small" />
                      </IconButton>
                    </Box>
                  </Box>
                  {idx < items.length - 1 && <Divider />}
                </Box>
              ))}
            </Paper>
          ))}
        </Grid>

        {/* Order Summary */}
        <Grid item xs={12} md={4}>
          <Paper elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3, p: 3, position: "sticky", top: 90 }}>
            <Typography variant="h6" fontWeight={700} mb={2}>Tóm tắt đơn hàng</Typography>

            {/* Coupon */}
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" fontWeight={600} mb={1}><LocalOffer sx={{ fontSize: 16, mr: 0.5, verticalAlign: "middle" }} />Mã giảm giá</Typography>
              <Box sx={{ display: "flex", gap: 1 }}>
                <TextField size="small" placeholder="Nhập mã..." value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleApplyCoupon()}
                  sx={{ flex: 1 }}
                />
                <Button variant="outlined" size="small" onClick={handleApplyCoupon} disabled={couponLoading}>
                  {couponLoading ? <CircularProgress size={16} /> : "Áp dụng"}
                </Button>
              </Box>
              {cart.coupon && (
                <Alert severity="success" sx={{ mt: 1, py: 0.5 }}>
                  Đã áp dụng: <strong>{cart.coupon.code}</strong> (-{cart.coupon.discountPercent}%)
                </Alert>
              )}
            </Box>

            <Divider sx={{ my: 2 }} />

            {/* Price Breakdown */}
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, mb: 2 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography variant="body2" color="text.secondary">Tạm tính:</Typography>
                <Typography variant="body2">{formatPrice(cart.totalMrpPrice || 0)}</Typography>
              </Box>
              {cart.discount > 0 && (
                <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                  <Typography variant="body2" color="success.main">Giảm giá:</Typography>
                  <Typography variant="body2" color="success.main">-{formatPrice(cart.discount)}</Typography>
                </Box>
              )}
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography variant="body2" color="text.secondary">Vận chuyển:</Typography>
                <Typography variant="body2" color="success.main">Miễn phí</Typography>
              </Box>
            </Box>

            <Divider sx={{ mb: 2 }} />
            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3 }}>
              <Typography variant="subtitle1" fontWeight={700}>Tổng cộng:</Typography>
              <Typography variant="h6" fontWeight={800} color="primary.main">{formatPrice(total)}</Typography>
            </Box>

            <Button fullWidth variant="contained" size="large" color="primary" endIcon={<ArrowForward />}
              component={Link} to="/checkout"
              sx={{ py: 1.5, background: "linear-gradient(135deg, #E53935, #FF7043)", mb: 1.5 }}>
              Tiến hành thanh toán
            </Button>
            <Button fullWidth variant="outlined" startIcon={<ShoppingBag />} component={Link} to="/products">
              Tiếp tục mua sắm
            </Button>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default CartPage;
