import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Box, Button, TextField, Typography, Paper, InputAdornment, CircularProgress, Alert } from "@mui/material";
import { Email, Store, CheckCircle } from "@mui/icons-material";
import { authApi } from "../../api/authApi";

const ForgotPasswordPage = () => {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const formik = useFormik({
    initialValues: { email: "" },
    validationSchema: Yup.object({ email: Yup.string().email("Email không hợp lệ").required("Email là bắt buộc") }),
    onSubmit: async (values) => {
      setLoading(true); setError("");
      try {
        await authApi.forgotPassword(values.email);
        setSubmitted(true);
      } catch (err) {
        setError(err.response?.data?.message || "Gửi email thất bại. Vui lòng thử lại.");
      } finally {
        setLoading(false);
      }
    },
  });

  return (
    <Box sx={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      background: "linear-gradient(135deg, #fff5f5 0%, #fff 50%, #fff3e0 100%)", p: 2,
    }}>
      <Paper elevation={0} sx={{
        width: "100%", maxWidth: 420, p: { xs: 3, sm: 5 }, borderRadius: 4,
        border: "1px solid", borderColor: "divider", boxShadow: "0 20px 60px rgba(229,57,53,0.1)",
      }}>
        <Box sx={{ textAlign: "center", mb: 3 }}>
          <Box sx={{
            width: 56, height: 56, borderRadius: "16px",
            background: submitted ? "linear-gradient(135deg, #4caf50, #66bb6a)" : "linear-gradient(135deg, #E53935, #FF7043)",
            display: "flex", alignItems: "center", justifyContent: "center", mx: "auto", mb: 1.5,
            transition: "all 0.3s",
          }}>
            {submitted ? <CheckCircle sx={{ color: "white", fontSize: 28 }} /> : <Store sx={{ color: "white", fontSize: 28 }} />}
          </Box>
          <Typography variant="h5" fontWeight={800}>{submitted ? "Email đã được gửi!" : "Quên mật khẩu"}</Typography>
          <Typography variant="body2" color="text.secondary" mt={1}>
            {submitted
              ? `Chúng tôi đã gửi hướng dẫn đặt lại mật khẩu đến ${formik.values.email}`
              : "Nhập email của bạn để nhận hướng dẫn đặt lại mật khẩu"}
          </Typography>
        </Box>

        {!submitted ? (
          <>
            {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{error}</Alert>}
            <Box component="form" onSubmit={formik.handleSubmit}>
              <TextField fullWidth label="Email" name="email" type="email" sx={{ mb: 2.5 }}
                value={formik.values.email} onChange={formik.handleChange} onBlur={formik.handleBlur}
                error={formik.touched.email && Boolean(formik.errors.email)}
                helperText={formik.touched.email && formik.errors.email}
                InputProps={{ startAdornment: <InputAdornment position="start"><Email color="action" /></InputAdornment> }}
              />
              <Button type="submit" fullWidth variant="contained" size="large" disabled={loading}
                sx={{ py: 1.5, background: "linear-gradient(135deg, #E53935, #FF7043)", mb: 2 }}>
                {loading ? <CircularProgress size={24} color="inherit" /> : "Gửi email đặt lại"}
              </Button>
            </Box>
          </>
        ) : (
          <Button fullWidth variant="outlined" color="primary" onClick={() => setSubmitted(false)} sx={{ mb: 2 }}>
            Gửi lại email
          </Button>
        )}

        <Typography variant="body2" textAlign="center">
          <Typography component={Link} to="/login" variant="body2"
            sx={{ color: "primary.main", fontWeight: 600, textDecoration: "none", "&:hover": { textDecoration: "underline" } }}>
            ← Quay lại đăng nhập
          </Typography>
        </Typography>
      </Paper>
    </Box>
  );
};

export default ForgotPasswordPage;
