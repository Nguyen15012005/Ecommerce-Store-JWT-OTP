import React, { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useFormik } from "formik";
import * as Yup from "yup";
import {
  Box, Button, TextField, Typography, Paper, InputAdornment,
  CircularProgress, Alert,
} from "@mui/material";
import { Person, Email, Phone, Store, VpnKey } from "@mui/icons-material";
import { registerThunk } from "../../features/auth/authSlice";
import { authApi } from "../../api/authApi";

const RegisterPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((s) => s.auth);
  const [otpSent, setOtpSent] = useState(false);
  const [isSendingOtp, setIsSendingOtp] = useState(false);

  const validationSchema = useMemo(
    () =>
      Yup.object({
        fullName: Yup.string().min(2, "Tên tối thiểu 2 ký tự").required("Họ tên là bắt buộc"),
        email: Yup.string().email("Email không hợp lệ").required("Email là bắt buộc"),
        mobile: Yup.string()
          .matches(/^[0-9]{10,11}$/, "Số điện thoại không hợp lệ")
          .required("Số điện thoại là bắt buộc"),
        ...(otpSent
          ? { otp: Yup.string().length(6, "Mã OTP phải có 6 chữ số").required("Mã OTP là bắt buộc") }
          : {}),
      }),
    [otpSent]
  );

  const formik = useFormik({
    initialValues: { fullName: "", email: "", mobile: "", otp: "" },
    validationSchema,
    onSubmit: async (values) => {
      const data = {
        fullName: values.fullName,
        email: values.email,
        mobile: values.mobile,
        otp: values.otp,
      };
      const result = await dispatch(registerThunk(data));
      if (registerThunk.fulfilled.match(result)) navigate("/login");
    },
  });

  const handleSendOtp = async () => {
    await formik.setFieldTouched('fullName', true, true);
    await formik.setFieldTouched('email', true, true);
    await formik.setFieldTouched('mobile', true, true);

    // Re-validate all three fields after touching
    await formik.validateForm();
    const { fullName: fnErr, email: emErr, mobile: mobErr } = formik.errors;

    if (!fnErr && !emErr && !mobErr &&
        formik.values.fullName && formik.values.email && formik.values.mobile) {
      setIsSendingOtp(true);
      try {
        await authApi.sendSignupOtp(formik.values.email);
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
      background: "linear-gradient(135deg, #fff5f5 0%, #fff 50%, #fff3e0 100%)", p: 2,
    }}>
      <Paper elevation={0} sx={{
        width: "100%", maxWidth: 480, p: { xs: 3, sm: 5 }, borderRadius: 4,
        border: "1px solid", borderColor: "divider", boxShadow: "0 20px 60px rgba(229,57,53,0.1)",
      }}>
        <Box sx={{ textAlign: "center", mb: 3 }}>
          <Box sx={{
            width: 56, height: 56, borderRadius: "16px",
            background: "linear-gradient(135deg, #E53935, #FF7043)",
            display: "flex", alignItems: "center", justifyContent: "center", mx: "auto", mb: 1.5,
          }}>
            <Store sx={{ color: "white", fontSize: 28 }} />
          </Box>
          <Typography variant="h5" fontWeight={800}>Tạo tài khoản</Typography>
          <Typography variant="body2" color="text.secondary" mt={0.5}>Đăng ký với mã OTP để tham gia DailyZone ngay hôm nay</Typography>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{error}</Alert>}

        <Box component="form" onSubmit={formik.handleSubmit}>
          <TextField fullWidth label="Họ và tên" name="fullName" sx={{ mb: 2 }}
            value={formik.values.fullName} onChange={formik.handleChange} onBlur={formik.handleBlur}
            disabled={otpSent}
            error={formik.touched.fullName && Boolean(formik.errors.fullName)}
            helperText={formik.touched.fullName && formik.errors.fullName}
            InputProps={{ startAdornment: <InputAdornment position="start"><Person color="action" /></InputAdornment> }}
          />
          <TextField fullWidth label="Email" name="email" type="email" sx={{ mb: 2 }}
            value={formik.values.email} onChange={formik.handleChange} onBlur={formik.handleBlur}
            disabled={otpSent}
            error={formik.touched.email && Boolean(formik.errors.email)}
            helperText={formik.touched.email && formik.errors.email}
            InputProps={{ startAdornment: <InputAdornment position="start"><Email color="action" /></InputAdornment> }}
          />
          <TextField fullWidth label="Số điện thoại" name="mobile" sx={{ mb: 2 }}
            value={formik.values.mobile} onChange={formik.handleChange} onBlur={formik.handleBlur}
            disabled={otpSent}
            error={formik.touched.mobile && Boolean(formik.errors.mobile)}
            helperText={formik.touched.mobile && formik.errors.mobile}
            InputProps={{ startAdornment: <InputAdornment position="start"><Phone color="action" /></InputAdornment> }}
          />
          
          {otpSent && (
            <TextField
              fullWidth label="Mã OTP" name="otp" type="text" sx={{ mb: 2.5 }}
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
                  Chỉnh sửa thông tin?
                </Typography>
              </Box>
              <Button type="submit" fullWidth variant="contained" size="large" disabled={loading}
                sx={{ py: 1.5, fontSize: 16, background: "linear-gradient(135deg, #E53935, #FF7043)", mb: 2 }}>
                {loading ? <CircularProgress size={24} color="inherit" /> : "Đăng ký"}
              </Button>
            </>
          )}

          <Typography variant="body2" textAlign="center">
            Đã có tài khoản?{" "}
            <Typography component={Link} to="/login" variant="body2"
              sx={{ color: "primary.main", fontWeight: 700, textDecoration: "none", "&:hover": { textDecoration: "underline" } }}>
              Đăng nhập
            </Typography>
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
};

export default RegisterPage;
