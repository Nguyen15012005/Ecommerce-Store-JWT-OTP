import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useFormik } from "formik";
import * as Yup from "yup";
import {
  Box, Typography, Paper, Grid, TextField, Button, Avatar,
  CircularProgress, InputAdornment, IconButton,
} from "@mui/material";
import { Person, Email, Phone, Store, PhotoCamera } from "@mui/icons-material";
import { fetchProfileThunk, updateProfileThunk } from "../../features/auth/authSlice";
import { authApi } from "../../api/authApi";
import { toast } from "react-toastify";

const SellerProfile = () => {
  const dispatch = useDispatch();
  const { user, loading } = useSelector((s) => s.auth);

  useEffect(() => { dispatch(fetchProfileThunk()); }, [dispatch]);

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: { fullName: user?.fullName || "", mobile: user?.mobile || "", businessName: user?.businessName || "" },
    validationSchema: Yup.object({ fullName: Yup.string().min(2).required("Bắt buộc"), mobile: Yup.string().matches(/^[0-9]{10,11}$/, "SĐT không hợp lệ") }),
    onSubmit: (values) => dispatch(updateProfileThunk(values)),
  });

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("avatar", file);
    try { await authApi.uploadAvatar(fd); dispatch(fetchProfileThunk()); toast.success("Cập nhật ảnh thành công!"); }
    catch { toast.error("Upload ảnh thất bại"); }
  };

  return (
    <Box>
      <Typography variant="h5" fontWeight={800} mb={3}>Hồ sơ người bán</Typography>
      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Paper elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3, p: 3, textAlign: "center" }}>
            <Box sx={{ position: "relative", display: "inline-block", mb: 2 }}>
              <Avatar src={user?.avatar} sx={{ width: 96, height: 96, bgcolor: "primary.main", fontSize: 38, mx: "auto" }}>{user?.fullName?.[0]}</Avatar>
              <IconButton component="label" size="small" sx={{ position: "absolute", bottom: -4, right: -4, bgcolor: "primary.main", color: "white", width: 30, height: 30, "&:hover": { bgcolor: "primary.dark" } }}>
                <PhotoCamera sx={{ fontSize: 16 }} />
                <input type="file" accept="image/*" hidden onChange={handleAvatarChange} />
              </IconButton>
            </Box>
            <Typography variant="h6" fontWeight={700}>{user?.fullName}</Typography>
            <Typography variant="body2" color="text.secondary">{user?.email}</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={8}>
          <Paper elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3, p: 3 }}>
            <Typography variant="h6" fontWeight={700} mb={2}>Thông tin người bán</Typography>
            <Box component="form" onSubmit={formik.handleSubmit}>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth label="Họ và tên" name="fullName" value={formik.values.fullName} onChange={formik.handleChange}
                    error={formik.touched.fullName && Boolean(formik.errors.fullName)} helperText={formik.touched.fullName && formik.errors.fullName}
                    InputProps={{ startAdornment: <InputAdornment position="start"><Person color="action" /></InputAdornment> }} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth label="Số điện thoại" name="mobile" value={formik.values.mobile} onChange={formik.handleChange}
                    InputProps={{ startAdornment: <InputAdornment position="start"><Phone color="action" /></InputAdornment> }} />
                </Grid>
                <Grid item xs={12}>
                  <TextField fullWidth label="Email" value={user?.email || ""} disabled
                    InputProps={{ startAdornment: <InputAdornment position="start"><Email color="action" /></InputAdornment> }} />
                </Grid>
                <Grid item xs={12}>
                  <TextField fullWidth label="Tên cửa hàng" name="businessName" value={formik.values.businessName} onChange={formik.handleChange}
                    InputProps={{ startAdornment: <InputAdornment position="start"><Store color="action" /></InputAdornment> }} />
                </Grid>
              </Grid>
              <Button type="submit" variant="contained" sx={{ mt: 2, background: "linear-gradient(135deg, #E53935, #FF7043)" }} disabled={loading}>
                {loading ? <CircularProgress size={20} color="inherit" /> : "Lưu thay đổi"}
              </Button>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default SellerProfile;
