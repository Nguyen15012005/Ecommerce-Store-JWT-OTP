import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useFormik } from "formik";
import * as Yup from "yup";
import {
  Box, Container, Typography, Tabs, Tab, Paper, Grid, TextField,
  Button, Avatar, IconButton, Divider, CircularProgress, Alert, InputAdornment,
} from "@mui/material";
import { Person, Lock, LocationOn, Edit, Visibility, VisibilityOff, PhotoCamera } from "@mui/icons-material";
import { fetchProfileThunk, updateProfileThunk } from "../../features/auth/authSlice";
import { authApi } from "../../api/authApi";
import { toast } from "react-toastify";
import EmptyState from "../../components/common/EmptyState";

const ProfilePage = () => {
  const dispatch = useDispatch();
  const { user, loading } = useSelector((s) => s.auth);
  const [tab, setTab] = useState(0);
  const [addresses, setAddresses] = useState([]);
  const [showOldPass, setShowOldPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [changingPass, setChangingPass] = useState(false);
  const [avatarLoading, setAvatarLoading] = useState(false);

  useEffect(() => {
    dispatch(fetchProfileThunk());
    authApi.getAddresses().then((r) => setAddresses(r.data || [])).catch(() => {});
  }, [dispatch]);

  const profileFormik = useFormik({
    enableReinitialize: true,
    initialValues: { fullName: user?.fullName || "", mobile: user?.mobile || "" },
    validationSchema: Yup.object({
      fullName: Yup.string().min(2).required("Họ tên là bắt buộc"),
      mobile: Yup.string().matches(/^[0-9]{10,11}$/, "SĐT không hợp lệ"),
    }),
    onSubmit: (values) => dispatch(updateProfileThunk(values)),
  });

  const passwordFormik = useFormik({
    initialValues: { oldPassword: "", newPassword: "", confirmPassword: "" },
    validationSchema: Yup.object({
      oldPassword: Yup.string().required("Nhập mật khẩu hiện tại"),
      newPassword: Yup.string().min(6, "Tối thiểu 6 ký tự").required("Nhập mật khẩu mới"),
      confirmPassword: Yup.string().oneOf([Yup.ref("newPassword")], "Mật khẩu xác nhận không khớp").required(),
    }),
    onSubmit: async (values, { resetForm }) => {
      setChangingPass(true);
      try {
        await authApi.changePassword(values);
        toast.success("Đổi mật khẩu thành công!");
        resetForm();
      } catch (err) {
        toast.error(err.response?.data?.message || "Đổi mật khẩu thất bại");
      } finally { setChangingPass(false); }
    },
  });

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setAvatarLoading(true);
    const formData = new FormData();
    formData.append("avatar", file);
    try {
      await authApi.uploadAvatar(formData);
      dispatch(fetchProfileThunk());
      toast.success("Cập nhật ảnh đại diện thành công!");
    } catch { toast.error("Upload ảnh thất bại"); }
    finally { setAvatarLoading(false); }
  };

  return (
    <Container maxWidth="md" sx={{ py: 3 }}>
      <Typography variant="h5" fontWeight={800} mb={3}>Tài khoản của tôi</Typography>

      {/* Avatar */}
      <Paper elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3, p: 3, mb: 3, display: "flex", alignItems: "center", gap: 3, flexWrap: "wrap" }}>
        <Box sx={{ position: "relative" }}>
          <Avatar src={user?.avatar} sx={{ width: 80, height: 80, bgcolor: "primary.main", fontSize: 32 }}>
            {user?.fullName?.[0]}
          </Avatar>
          <IconButton component="label" size="small" disabled={avatarLoading}
            sx={{ position: "absolute", bottom: -4, right: -4, bgcolor: "primary.main", color: "white", width: 28, height: 28, "&:hover": { bgcolor: "primary.dark" } }}>
            {avatarLoading ? <CircularProgress size={14} color="inherit" /> : <PhotoCamera sx={{ fontSize: 16 }} />}
            <input type="file" accept="image/*" hidden onChange={handleAvatarChange} />
          </IconButton>
        </Box>
        <Box>
          <Typography variant="h6" fontWeight={700}>{user?.fullName}</Typography>
          <Typography variant="body2" color="text.secondary">{user?.email}</Typography>
        </Box>
      </Paper>

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ borderBottom: 1, borderColor: "divider", mb: 3 }}>
        <Tab icon={<Person />} iconPosition="start" label="Thông tin" />
        <Tab icon={<LocationOn />} iconPosition="start" label="Địa chỉ" />
        <Tab icon={<Lock />} iconPosition="start" label="Bảo mật" />
      </Tabs>

      {/* Tab 0: Profile Info */}
      {tab === 0 && (
        <Paper elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3, p: 3 }}>
          <Typography variant="h6" fontWeight={700} mb={2}>Thông tin cá nhân</Typography>
          <Box component="form" onSubmit={profileFormik.handleSubmit}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Họ và tên" name="fullName"
                  value={profileFormik.values.fullName} onChange={profileFormik.handleChange} onBlur={profileFormik.handleBlur}
                  error={profileFormik.touched.fullName && Boolean(profileFormik.errors.fullName)}
                  helperText={profileFormik.touched.fullName && profileFormik.errors.fullName}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Số điện thoại" name="mobile"
                  value={profileFormik.values.mobile} onChange={profileFormik.handleChange}
                  error={profileFormik.touched.mobile && Boolean(profileFormik.errors.mobile)}
                  helperText={profileFormik.touched.mobile && profileFormik.errors.mobile}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth label="Email" value={user?.email || ""} disabled />
              </Grid>
            </Grid>
            <Button type="submit" variant="contained" sx={{ mt: 2 }} disabled={loading}>
              {loading ? <CircularProgress size={20} /> : "Lưu thay đổi"}
            </Button>
          </Box>
        </Paper>
      )}

      {/* Tab 1: Addresses */}
      {tab === 1 && (
        <Box>
          {addresses.length === 0 ? (
            <EmptyState type="default" title="Chưa có địa chỉ nào" description="Thêm địa chỉ giao hàng để thanh toán nhanh hơn" />
          ) : (
            addresses.map((addr) => (
              <Paper key={addr.id} elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3, p: 2.5, mb: 2 }}>
                <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                  <Box>
                    <Typography variant="body2" fontWeight={700}>{addr.fullName} | {addr.phone}</Typography>
                    <Typography variant="body2" color="text.secondary">{addr.address}, {addr.district}, {addr.city}</Typography>
                  </Box>
                  <IconButton size="small"><Edit fontSize="small" /></IconButton>
                </Box>
              </Paper>
            ))
          )}
        </Box>
      )}

      {/* Tab 2: Security */}
      {tab === 2 && (
        <Paper elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3, p: 3 }}>
          <Typography variant="h6" fontWeight={700} mb={2}>Đổi mật khẩu</Typography>
          <Box component="form" onSubmit={passwordFormik.handleSubmit}>
            <TextField fullWidth label="Mật khẩu hiện tại" name="oldPassword" sx={{ mb: 2 }}
              type={showOldPass ? "text" : "password"}
              value={passwordFormik.values.oldPassword} onChange={passwordFormik.handleChange}
              error={passwordFormik.touched.oldPassword && Boolean(passwordFormik.errors.oldPassword)}
              helperText={passwordFormik.touched.oldPassword && passwordFormik.errors.oldPassword}
              InputProps={{ endAdornment: <InputAdornment position="end"><IconButton size="small" onClick={() => setShowOldPass((p) => !p)}>{showOldPass ? <VisibilityOff /> : <Visibility />}</IconButton></InputAdornment> }}
            />
            <TextField fullWidth label="Mật khẩu mới" name="newPassword" sx={{ mb: 2 }}
              type={showNewPass ? "text" : "password"}
              value={passwordFormik.values.newPassword} onChange={passwordFormik.handleChange}
              error={passwordFormik.touched.newPassword && Boolean(passwordFormik.errors.newPassword)}
              helperText={passwordFormik.touched.newPassword && passwordFormik.errors.newPassword}
              InputProps={{ endAdornment: <InputAdornment position="end"><IconButton size="small" onClick={() => setShowNewPass((p) => !p)}>{showNewPass ? <VisibilityOff /> : <Visibility />}</IconButton></InputAdornment> }}
            />
            <TextField fullWidth label="Xác nhận mật khẩu mới" name="confirmPassword" sx={{ mb: 2.5 }}
              type="password"
              value={passwordFormik.values.confirmPassword} onChange={passwordFormik.handleChange}
              error={passwordFormik.touched.confirmPassword && Boolean(passwordFormik.errors.confirmPassword)}
              helperText={passwordFormik.touched.confirmPassword && passwordFormik.errors.confirmPassword}
            />
            <Button type="submit" variant="contained" disabled={changingPass}>
              {changingPass ? <CircularProgress size={20} /> : "Đổi mật khẩu"}
            </Button>
          </Box>
        </Paper>
      )}
    </Container>
  );
};

export default ProfilePage;
