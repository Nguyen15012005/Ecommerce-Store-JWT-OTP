import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useFormik } from "formik";
import * as Yup from "yup";
import {
  Box, Container, Grid, Typography, Button, Paper, Divider,
  TextField, Radio, RadioGroup, FormControlLabel, FormControl,
  Stepper, Step, StepLabel, Chip, CircularProgress, Alert,
} from "@mui/material";
import {
  LocationOn, Payment, CheckCircle, AccountBalance,
  CreditCard, MoneyOff,
} from "@mui/icons-material";
import { placeOrderThunk } from "../../features/order/orderSlice";
import { fetchCartThunk, selectCart, selectCartTotal, clearCartState } from "../../features/cart/cartSlice";
import { authApi } from "../../api/authApi";

const formatPrice = (p) => p?.toLocaleString("vi-VN", { style: "currency", currency: "VND" }) || "0 ₫";

const addressSchema = Yup.object({
  fullName: Yup.string().required("Họ tên là bắt buộc"),
  phone: Yup.string().matches(/^[0-9]{10,11}$/, "SĐT không hợp lệ").required("SĐT là bắt buộc"),
  address: Yup.string().required("Địa chỉ là bắt buộc"),
  city: Yup.string().required("Tỉnh/Thành là bắt buộc"),
});

const paymentMethods = [
  { value: "COD", label: "Thanh toán khi nhận hàng", icon: <MoneyOff />, desc: "Thanh toán tiền mặt khi giao hàng" },
  { value: "BANK_TRANSFER", label: "Chuyển khoản ngân hàng", icon: <AccountBalance />, desc: "MoMo / Ngân hàng nội địa" },
  { value: "STRIPE", label: "Thẻ tín dụng / Stripe", icon: <CreditCard />, desc: "Visa, Mastercard (quốc tế)" },
];

const CheckoutPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const cart = useSelector(selectCart);
  const total = useSelector(selectCartTotal);
  const { placing, placedOrder } = useSelector((s) => s.order);

  const [step, setStep] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);

  useEffect(() => {
    dispatch(fetchCartThunk());
    authApi.getAddresses().then((r) => setSavedAddresses(r.data || [])).catch(() => {});
  }, [dispatch]);

  useEffect(() => {
    if (placedOrder) {
      dispatch(clearCartState());
      navigate(`/orders/${placedOrder.id}`, { state: { success: true } });
    }
  }, [placedOrder]);

  const formik = useFormik({
    initialValues: { fullName: "", phone: "", address: "", city: "", district: "", ward: "", note: "" },
    validationSchema: addressSchema,
    onSubmit: (values) => {
      if (!cart?.cartItems?.length) return;
      dispatch(placeOrderThunk({
        shippingAddress: values,
        paymentMethod,
        cartId: cart.id,
      }));
    },
  });

  const handleSelectSavedAddress = (addr) => {
    setSelectedAddressId(addr.id);
    formik.setValues({ fullName: addr.fullName, phone: addr.phone, address: addr.address, city: addr.city, district: addr.district || "", ward: addr.ward || "", note: "" });
  };

  const steps = ["Địa chỉ giao hàng", "Phương thức thanh toán", "Xác nhận đơn hàng"];

  if (!cart?.cartItems?.length) {
    return (
      <Container maxWidth="md" sx={{ py: 8, textAlign: "center" }}>
        <Typography variant="h5" fontWeight={700} mb={2}>Giỏ hàng trống</Typography>
        <Button variant="contained" onClick={() => navigate("/products")}>Tiếp tục mua sắm</Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Typography variant="h5" fontWeight={800} mb={3}>Thanh toán</Typography>

      <Stepper activeStep={step} sx={{ mb: 4 }}>
        {steps.map((label) => (
          <Step key={label}>
            <StepLabel><Typography variant="body2" fontWeight={600}>{label}</Typography></StepLabel>
          </Step>
        ))}
      </Stepper>

      <Grid container spacing={3}>
        {/* Left: Steps */}
        <Grid item xs={12} md={8}>
          <Box component="form" onSubmit={formik.handleSubmit}>
            {/* Step 0: Address */}
            {step === 0 && (
              <Paper elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3, p: 3 }}>
                <Typography variant="h6" fontWeight={700} mb={2}>
                  <LocationOn sx={{ mr: 1, verticalAlign: "middle", color: "primary.main" }} />Địa chỉ giao hàng
                </Typography>

                {/* Saved Addresses */}
                {savedAddresses.length > 0 && (
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="body2" fontWeight={600} mb={1.5}>Địa chỉ đã lưu:</Typography>
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                      {savedAddresses.map((addr) => (
                        <Paper key={addr.id} onClick={() => handleSelectSavedAddress(addr)}
                          elevation={0} sx={{
                            p: 2, border: "1px solid", borderRadius: 2, cursor: "pointer",
                            borderColor: selectedAddressId === addr.id ? "primary.main" : "divider",
                            bgcolor: selectedAddressId === addr.id ? "rgba(229,57,53,0.04)" : "white",
                            "&:hover": { borderColor: "primary.main" }, transition: "all 0.15s",
                          }}>
                          <Typography variant="body2" fontWeight={700}>{addr.fullName} | {addr.phone}</Typography>
                          <Typography variant="caption" color="text.secondary">{addr.address}, {addr.city}</Typography>
                          {addr.isDefault && <Chip label="Mặc định" size="small" color="primary" sx={{ ml: 1 }} />}
                        </Paper>
                      ))}
                    </Box>
                    <Divider sx={{ my: 2 }}><Typography variant="caption">Hoặc nhập địa chỉ mới</Typography></Divider>
                  </Box>
                )}

                <Grid container spacing={2}>
                  {[
                    { name: "fullName", label: "Họ và tên", xs: 12, sm: 6 },
                    { name: "phone", label: "Số điện thoại", xs: 12, sm: 6 },
                    { name: "address", label: "Địa chỉ cụ thể (số nhà, đường)", xs: 12 },
                    { name: "ward", label: "Phường/Xã", xs: 12, sm: 4 },
                    { name: "district", label: "Quận/Huyện", xs: 12, sm: 4 },
                    { name: "city", label: "Tỉnh/Thành phố", xs: 12, sm: 4 },
                    { name: "note", label: "Ghi chú (tuỳ chọn)", xs: 12 },
                  ].map(({ name, label, xs, sm }) => (
                    <Grid item xs={xs} sm={sm} key={name}>
                      <TextField fullWidth label={label} name={name} size="small"
                        value={formik.values[name]} onChange={formik.handleChange} onBlur={formik.handleBlur}
                        error={formik.touched[name] && Boolean(formik.errors[name])}
                        helperText={formik.touched[name] && formik.errors[name]}
                      />
                    </Grid>
                  ))}
                </Grid>
                <Button fullWidth variant="contained" sx={{ mt: 3, py: 1.3 }}
                  onClick={async () => { const errors = await formik.validateForm(); if (Object.keys(errors).filter(k => ["fullName","phone","address","city"].includes(k)).length === 0) setStep(1); else formik.setTouched({ fullName: true, phone: true, address: true, city: true }); }}>
                  Tiếp tục
                </Button>
              </Paper>
            )}

            {/* Step 1: Payment */}
            {step === 1 && (
              <Paper elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3, p: 3 }}>
                <Typography variant="h6" fontWeight={700} mb={2}>
                  <Payment sx={{ mr: 1, verticalAlign: "middle", color: "primary.main" }} />Phương thức thanh toán
                </Typography>
                <FormControl component="fieldset" fullWidth>
                  <RadioGroup value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                    {paymentMethods.map((pm) => (
                      <Paper key={pm.value} onClick={() => setPaymentMethod(pm.value)}
                        elevation={0} sx={{
                          mb: 1.5, p: 2, border: "1px solid", borderRadius: 2, cursor: "pointer",
                          borderColor: paymentMethod === pm.value ? "primary.main" : "divider",
                          bgcolor: paymentMethod === pm.value ? "rgba(229,57,53,0.04)" : "white",
                          transition: "all 0.15s",
                        }}>
                        <FormControlLabel value={pm.value} control={<Radio color="primary" />}
                          label={
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                              <Box color="primary.main">{pm.icon}</Box>
                              <Box>
                                <Typography variant="body2" fontWeight={700}>{pm.label}</Typography>
                                <Typography variant="caption" color="text.secondary">{pm.desc}</Typography>
                              </Box>
                            </Box>
                          }
                        />
                      </Paper>
                    ))}
                  </RadioGroup>
                </FormControl>
                <Box sx={{ display: "flex", gap: 2, mt: 2 }}>
                  <Button variant="outlined" onClick={() => setStep(0)} sx={{ flex: 1 }}>Quay lại</Button>
                  <Button variant="contained" onClick={() => setStep(2)} sx={{ flex: 2 }}>Xem lại đơn hàng</Button>
                </Box>
              </Paper>
            )}

            {/* Step 2: Confirm */}
            {step === 2 && (
              <Paper elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3, p: 3 }}>
                <Typography variant="h6" fontWeight={700} mb={2}>
                  <CheckCircle sx={{ mr: 1, verticalAlign: "middle", color: "success.main" }} />Xác nhận đơn hàng
                </Typography>

                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" fontWeight={700} mb={1}>Địa chỉ giao hàng:</Typography>
                  <Typography variant="body2">{formik.values.fullName} | {formik.values.phone}</Typography>
                  <Typography variant="body2" color="text.secondary">{formik.values.address}, {formik.values.ward}, {formik.values.district}, {formik.values.city}</Typography>
                </Box>
                <Divider sx={{ my: 2 }} />
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" fontWeight={700} mb={1}>Phương thức thanh toán:</Typography>
                  <Chip label={paymentMethods.find((p) => p.value === paymentMethod)?.label} color="primary" variant="outlined" />
                </Box>
                <Divider sx={{ my: 2 }} />
                <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                  {cart.cartItems.map((item) => (
                    <Box key={item.id} sx={{ display: "flex", justifyContent: "space-between", py: 0.5 }}>
                      <Typography variant="body2" noWrap sx={{ maxWidth: "60%" }}>{item.product?.title} × {item.quantity}</Typography>
                      <Typography variant="body2" fontWeight={600}>{formatPrice((item.sellingPrice || item.product?.sellingPrice) * item.quantity)}</Typography>
                    </Box>
                  ))}
                </Box>

                <Box sx={{ display: "flex", gap: 2, mt: 3 }}>
                  <Button variant="outlined" onClick={() => setStep(1)} sx={{ flex: 1 }}>Quay lại</Button>
                  <Button type="submit" variant="contained" onClick={formik.handleSubmit} disabled={placing} sx={{ flex: 2, background: "linear-gradient(135deg, #E53935, #FF7043)", py: 1.3 }}>
                    {placing ? <CircularProgress size={22} color="inherit" /> : `Đặt hàng - ${formatPrice(total)}`}
                  </Button>
                </Box>
              </Paper>
            )}
          </Box>
        </Grid>

        {/* Right: Order Summary */}
        <Grid item xs={12} md={4}>
          <Paper elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3, p: 2.5, position: "sticky", top: 90 }}>
            <Typography variant="subtitle1" fontWeight={700} mb={2}>Sản phẩm</Typography>
            {cart.cartItems.map((item) => (
              <Box key={item.id} sx={{ display: "flex", gap: 1.5, mb: 1.5 }}>
                <Box component="img" src={item.product?.images?.[0]} alt=""
                  sx={{ width: 52, height: 52, objectFit: "cover", borderRadius: 1.5, border: "1px solid", borderColor: "divider", flexShrink: 0 }} />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="caption" fontWeight={600} display="block" noWrap>{item.product?.title}</Typography>
                  <Typography variant="caption" color="text.secondary">x{item.quantity}</Typography>
                </Box>
                <Typography variant="caption" fontWeight={700}>{formatPrice((item.sellingPrice || item.product?.sellingPrice) * item.quantity)}</Typography>
              </Box>
            ))}
            <Divider sx={{ my: 2 }} />
            <Box sx={{ display: "flex", justifyContent: "space-between" }}>
              <Typography variant="subtitle2" fontWeight={700}>Tổng cộng:</Typography>
              <Typography variant="subtitle1" fontWeight={800} color="primary.main">{formatPrice(total)}</Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default CheckoutPage;
