import React, { useEffect, useState } from "react";
import {
  Box, Typography, Paper, Button, Table, TableHead, TableRow, TableCell,
  TableBody, TableContainer, Chip, IconButton, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, Grid, InputAdornment,
} from "@mui/material";
import { Add, Edit, Delete, LocalOffer } from "@mui/icons-material";
import { useFormik } from "formik";
import * as Yup from "yup";
import { adminApi } from "../../api/adminApi";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import { toast } from "react-toastify";

const AdminCouponManagement = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getAllCoupons();
      setCoupons(res.data || []);
    } catch {
      setCoupons([
        { id: 1, code: "SALE10", discountPercent: 10, minimumOrderValue: 200000, expiryDate: "2026-12-31", usageLimit: 100, usedCount: 42, active: true },
        { id: 2, code: "FREESHIP", discountPercent: 0, shippingDiscount: true, minimumOrderValue: 0, expiryDate: "2026-06-30", usageLimit: 500, usedCount: 123, active: true },
        { id: 3, code: "VIP30", discountPercent: 30, minimumOrderValue: 1000000, expiryDate: "2026-05-31", usageLimit: 50, usedCount: 50, active: false },
      ]);
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const formik = useFormik({
    initialValues: { code: "", discountPercent: "", minimumOrderValue: "", expiryDate: "", usageLimit: "" },
    validationSchema: Yup.object({
      code: Yup.string().required("Mã là bắt buộc").matches(/^[A-Z0-9]+$/, "Chỉ chữ HOA và số"),
      discountPercent: Yup.number().min(0).max(100).required("Bắt buộc"),
      minimumOrderValue: Yup.number().min(0).required("Bắt buộc"),
      expiryDate: Yup.string().required("Bắt buộc"),
      usageLimit: Yup.number().integer().min(1).required("Bắt buộc"),
    }),
    onSubmit: async (values, { resetForm }) => {
      setSaving(true);
      try {
        if (editId) await adminApi.updateCoupon(editId, values);
        else await adminApi.createCoupon(values);
        toast.success(editId ? "Cập nhật thành công!" : "Tạo mã thành công!");
        setFormOpen(false);
        resetForm();
        setEditId(null);
        load();
      } catch { toast.error("Thao tác thất bại"); }
      finally { setSaving(false); }
    },
  });

  const handleEdit = (coupon) => {
    setEditId(coupon.id);
    formik.setValues({ code: coupon.code, discountPercent: coupon.discountPercent, minimumOrderValue: coupon.minimumOrderValue, expiryDate: coupon.expiryDate?.substring(0, 10), usageLimit: coupon.usageLimit });
    setFormOpen(true);
  };

  const handleDelete = async () => {
    setDeleting(true);
    try { await adminApi.deleteCoupon(deleteId); toast.success("Đã xóa mã giảm giá!"); setDeleteId(null); load(); }
    catch { toast.error("Xóa thất bại"); }
    finally { setDeleting(false); }
  };

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <Typography variant="h5" fontWeight={800}>Quản lý mã giảm giá</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => { setEditId(null); formik.resetForm(); setFormOpen(true); }}
          sx={{ background: "linear-gradient(135deg, #E53935, #FF7043)" }}>
          Tạo mã mới
        </Button>
      </Box>

      <Paper elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3 }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Mã</TableCell>
                <TableCell align="center">Giảm</TableCell>
                <TableCell align="right">Đơn tối thiểu</TableCell>
                <TableCell align="center">Đã dùng</TableCell>
                <TableCell align="center">Hết hạn</TableCell>
                <TableCell align="center">Trạng thái</TableCell>
                <TableCell align="center">Thao tác</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {coupons.map((c) => (
                <TableRow key={c.id} hover>
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <LocalOffer color="primary" fontSize="small" />
                      <Typography variant="body2" fontWeight={700} fontFamily="monospace">{c.code}</Typography>
                    </Box>
                  </TableCell>
                  <TableCell align="center"><Chip label={`${c.discountPercent}%`} color="primary" size="small" /></TableCell>
                  <TableCell align="right"><Typography variant="body2">{c.minimumOrderValue?.toLocaleString("vi")}đ</Typography></TableCell>
                  <TableCell align="center">
                    <Typography variant="body2">{c.usedCount}/{c.usageLimit}</Typography>
                  </TableCell>
                  <TableCell align="center"><Typography variant="caption">{new Date(c.expiryDate).toLocaleDateString("vi-VN")}</Typography></TableCell>
                  <TableCell align="center"><Chip label={c.active ? "Hiệu lực" : "Hết hạn"} color={c.active ? "success" : "default"} size="small" /></TableCell>
                  <TableCell align="center">
                    <IconButton size="small" color="primary" onClick={() => handleEdit(c)}><Edit fontSize="small" /></IconButton>
                    <IconButton size="small" color="error" onClick={() => setDeleteId(c.id)}><Delete fontSize="small" /></IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Create/Edit Dialog */}
      <Dialog open={formOpen} onClose={() => setFormOpen(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle fontWeight={700}>{editId ? "Sửa mã giảm giá" : "Tạo mã giảm giá mới"}</DialogTitle>
        <DialogContent>
          <Box component="form" sx={{ mt: 1 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Mã voucher *" name="code" value={formik.values.code} onChange={formik.handleChange}
                  error={formik.touched.code && Boolean(formik.errors.code)} helperText={formik.touched.code && formik.errors.code}
                  disabled={Boolean(editId)} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Giảm (%) *" name="discountPercent" type="number" value={formik.values.discountPercent} onChange={formik.handleChange}
                  error={formik.touched.discountPercent && Boolean(formik.errors.discountPercent)} helperText={formik.touched.discountPercent && formik.errors.discountPercent} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Đơn tối thiểu (đ)" name="minimumOrderValue" type="number" value={formik.values.minimumOrderValue} onChange={formik.handleChange} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Giới hạn sử dụng" name="usageLimit" type="number" value={formik.values.usageLimit} onChange={formik.handleChange} />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth label="Ngày hết hạn *" name="expiryDate" type="date" value={formik.values.expiryDate} onChange={formik.handleChange}
                  InputLabelProps={{ shrink: true }}
                  error={formik.touched.expiryDate && Boolean(formik.errors.expiryDate)} />
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setFormOpen(false)}>Hủy</Button>
          <Button variant="contained" onClick={formik.handleSubmit} disabled={saving}>
            {saving ? "Đang lưu..." : editId ? "Cập nhật" : "Tạo mã"}
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog open={Boolean(deleteId)} onClose={() => setDeleteId(null)} onConfirm={handleDelete}
        title="Xóa mã giảm giá" message="Bạn có chắc muốn xóa mã giảm giá này?" confirmText="Xóa" loading={deleting} />
    </Box>
  );
};

export default AdminCouponManagement;
