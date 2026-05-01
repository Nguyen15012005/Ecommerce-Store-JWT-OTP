import React, { useEffect, useState, useMemo } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useFormik } from "formik";
import * as Yup from "yup";
import {
  Box, Button, TextField, Typography, Paper, InputAdornment,
  Divider, CircularProgress, Alert,
} from "@mui/material";
import { Email, Store, VpnKey } from "@mui/icons-material";
import { loginThunk, clearError } from "../../features/auth/authSlice";
import { authApi } from "../../api/authApi";

const LoginPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { loading, error, isAuthenticated, user } = useSelector((s) => s.auth);
  const from = location.state?.from?.pathname || "/";
  const [otpSent, setOtpSent] = useState(false);
  const [isSendingOtp, setIsSendingOtp] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      const role = user?.role;
      if (role === "ADMIN" || role === "ROLE_ADMIN") navigate("/admin/dashboard", { replace: true });
      else if (role === "SELLER" || role === "ROLE_SELLER") navigate("/seller/dashboard", { replace: true });
      else navigate(from, { replace: true });
    }
    return () => dispatch(clearError());
  }, [isAuthenticated, user, navigate, from, dispatch]);

  const validationSchema = useMemo(
    () =>
      Yup.object({
        email: Yup.string().email("Email không hợp lệ").required("Email là bắt buộc"),
        ...(otpSent
          ? { otp: Yup.string().length(6, "Mã OTP phải có 6 chữ số").required("Mã OTP là bắt buộc") }
          : {}),
      }),
    [otpSent]
  );

  const formik = useFormik({
    initialValues: { email: "", otp: "" },
    validationSchema,
    onSubmit: (values) => {
      dispatch(loginThunk({ email: values.email, otp: values.otp }));
    },
  });

  const handleSendOtp = async () => {
    // Touch the field first so errors display
    await formik.setFieldTouched('email', true, true);
    const emailError = formik.errors.email ||
      (await formik.validateField('email'));
    if (!emailError && formik.values.email) {
      setIsSendingOtp(true);
      try {
        await authApi.sendLoginOtp(formik.values.email);
        setOtpSent(true);
      } catch (err) {
        const msg =
          err.response?.data?.message || err.message || "Không thể gửi OTP, vui lòng thử lại.";
        formik.setFieldError('email', msg);
      } finally {
        setIsSendingOtp(false);
      }
    }
  };

  return (
    <Box sx={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      background: "linear-gradient(135deg, #fff5f5 0%, #fff 50%, #fff3e0 100%)",
      p: 2,
    }}>
      <Paper elevation={0} sx={{
        width: "100%", maxWidth: 440, p: { xs: 3, sm: 5 },
        borderRadius: 4, border: "1px solid", borderColor: "divider",
        boxShadow: "0 20px 60px rgba(229,57,53,0.1)",
      }}>
        {/* Logo */}
        <Box sx={{ textAlign: "center", mb: 4 }}>
          <Box sx={{
            width: 56, height: 56, borderRadius: "16px",
            background: "linear-gradient(135deg, #E53935, #FF7043)",
            display: "flex", alignItems: "center", justifyContent: "center",
            mx: "auto", mb: 1.5,
          }}>
            <Store sx={{ color: "white", fontSize: 28 }} />
          </Box>
          <Typography variant="h5" fontWeight={800}>Chào mừng trở lại!</Typography>
          <Typography variant="body2" color="text.secondary" mt={0.5}>
            Đăng nhập để tiếp tục mua sắm
          </Typography>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{error}</Alert>}

        <Box component="form" onSubmit={formik.handleSubmit}>
          <TextField
            fullWidth label="Email" name="email" type="email" sx={{ mb: 2 }}
            value={formik.values.email}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            disabled={otpSent}
            error={formik.touched.email && Boolean(formik.errors.email)}
            helperText={formik.touched.email && formik.errors.email}
            InputProps={{ startAdornment: <InputAdornment position="start"><Email color="action" /></InputAdornment> }}
          />
          
          {otpSent && (
            <TextField
              fullWidth label="Mã OTP" name="otp" type="text" sx={{ mb: 2 }}
              value={formik.values.otp}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              placeholder="Nhập 6 chữ số OTP"
              error={formik.touched.otp && Boolean(formik.errors.otp)}
              helperText={formik.touched.otp && formik.errors.otp}
              InputProps={{ startAdornment: <InputAdornment position="start"><VpnKey color="action" /></InputAdornment> }}
            />
          )}

          {!otpSent ? (
            <Button fullWidth variant="contained" size="large" disabled={isSendingOtp}
              onClick={handleSendOtp}
              sx={{ py: 1.5, fontSize: 16, background: "linear-gradient(135deg, #E53935, #FF7043)", mb: 2 }}>
              {isSendingOtp ? <CircularProgress size={24} color="inherit" /> : "Nhận mã OTP"}
            </Button>
          ) : (
            <>
              <Box sx={{ textAlign: "right", mb: 2.5 }}>
                <Typography variant="body2" component="span" onClick={() => setOtpSent(false)}
                  sx={{ cursor: "pointer", color: "primary.main", fontWeight: 500, "&:hover": { textDecoration: "underline" } }}>
                  Gửi lại mã? Hoặc đổi Email
                </Typography>
              </Box>
              <Button type="submit" fullWidth variant="contained" size="large" disabled={loading}
                sx={{ py: 1.5, fontSize: 16, background: "linear-gradient(135deg, #E53935, #FF7043)", mb: 2 }}>
                {loading ? <CircularProgress size={24} color="inherit" /> : "Đăng nhập"}
              </Button>
            </>
          )}

          <Divider sx={{ my: 2 }}><Typography variant="caption" color="text.secondary">hoặc</Typography></Divider>

          <Typography variant="body2" textAlign="center">
            Chưa có tài khoản?{" "}
            <Typography component={Link} to="/register" variant="body2"
              sx={{ color: "primary.main", fontWeight: 700, textDecoration: "none", "&:hover": { textDecoration: "underline" } }}>
              Đăng ký ngay
            </Typography>
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
};

export default LoginPage;
