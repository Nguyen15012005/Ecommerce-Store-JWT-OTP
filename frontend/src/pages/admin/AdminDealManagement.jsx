import React, { useEffect, useState } from "react";
import { Box, Typography, Paper, Button, Grid, TextField, IconButton, Chip, Dialog, DialogTitle, DialogContent, DialogActions } from "@mui/material";
import { Add, Edit, Delete, FlashOn } from "@mui/icons-material";
import { useFormik } from "formik";
import * as Yup from "yup";
import { adminApi } from "../../api/adminApi";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import { toast } from "react-toastify";

const AdminDealManagement = () => {
  const [deals, setDeals] = useState([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const r = await adminApi.getDeals();
      setDeals(r.data || []);
    } catch {
      setDeals([
        { id: 1, title: "Flash Sale Cuối Tuần", discountPercent: 50, startDate: "2026-05-03T00:00", endDate: "2026-05-04T23:59", active: true },
        { id: 2, title: "Siêu Sale 5.5", discountPercent: 55, startDate: "2026-05-05T00:00", endDate: "2026-05-05T23:59", active: false },
      ]);
    }
  };

  useEffect(() => { load(); }, []);

  const formik = useFormik({
    initialValues: { title: "", discountPercent: "", startDate: "", endDate: "" },
    validationSchema: Yup.object({
      title: Yup.string().required("Tên deal là bắt buộc"),
      discountPercent: Yup.number().min(1).max(100).required("Bắt buộc"),
      startDate: Yup.string().required("Bắt buộc"),
      endDate: Yup.string().required("Bắt buộc"),
    }),
    onSubmit: async (values, { resetForm }) => {
      setSaving(true);
      try {
        if (editId) await adminApi.updateDeal(editId, values);
        else await adminApi.createDeal(values);
        toast.success(editId ? "Cập nhật deal thành công!" : "Tạo deal thành công!");
        setFormOpen(false);
        resetForm();
        setEditId(null);
        load();
      } catch { toast.error("Thao tác thất bại"); }
      finally { setSaving(false); }
    },
  });

  const handleEdit = (deal) => {
    setEditId(deal.id);
    formik.setValues({
      title: deal.title,
      discountPercent: deal.discountPercent,
      startDate: deal.startDate?.substring(0, 16),
      endDate: deal.endDate?.substring(0, 16),
    });
    setFormOpen(true);
  };

  const handleDelete = async () => {
    try {
      await adminApi.deleteDeal(deleteId);
      toast.success("Đã xóa deal!");
      setDeleteId(null);
      load();
    } catch { toast.error("Xóa thất bại"); }
  };

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <Typography variant="h5" fontWeight={800}>Quản lý khuyến mãi</Typography>
        <Button variant="contained" startIcon={<Add />}
          onClick={() => { setEditId(null); formik.resetForm(); setFormOpen(true); }}
          sx={{ background: "linear-gradient(135deg, #E53935, #FF7043)" }}>
          Tạo deal mới
        </Button>
      </Box>

      <Grid container spacing={2}>
        {deals.map((deal) => (
          <Grid item xs={12} md={6} key={deal.id}>
            <Paper elevation={0} sx={{
              border: "1px solid", borderColor: deal.active ? "primary.main" : "divider",
              borderRadius: 3, p: 3, position: "relative", overflow: "hidden",
            }}>
              {deal.active && (
                <Box sx={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: "linear-gradient(90deg, #E53935, #FF7043)" }} />
              )}
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <Box>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                    <FlashOn color="primary" />
                    <Typography variant="h6" fontWeight={700}>{deal.title}</Typography>
                  </Box>
                  <Chip label={`Giảm ${deal.discountPercent}%`} color="primary" sx={{ mb: 1.5, fontWeight: 700 }} />
                  <Typography variant="caption" color="text.secondary" display="block">
                    Bắt đầu: {new Date(deal.startDate).toLocaleString("vi-VN")}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" display="block">
                    Kết thúc: {new Date(deal.endDate).toLocaleString("vi-VN")}
                  </Typography>
                  <Chip label={deal.active ? "Đang diễn ra" : "Chưa bắt đầu"}
                    color={deal.active ? "success" : "default"} size="small" sx={{ mt: 1 }} />
                </Box>
                <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
                  <IconButton size="small" color="primary" onClick={() => handleEdit(deal)}><Edit /></IconButton>
                  <IconButton size="small" color="error" onClick={() => setDeleteId(deal.id)}><Delete /></IconButton>
                </Box>
              </Box>
            </Paper>
          </Grid>
        ))}
      </Grid>

      {deals.length === 0 && (
        <Paper elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3, p: 6, textAlign: "center" }}>
          <FlashOn sx={{ fontSize: 48, color: "text.disabled", mb: 1 }} />
          <Typography color="text.secondary">Chưa có deal nào. Tạo deal đầu tiên!</Typography>
        </Paper>
      )}

      {/* Form Dialog */}
      <Dialog open={formOpen} onClose={() => setFormOpen(false)} maxWidth="sm" fullWidth
        PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle fontWeight={700}>{editId ? "Sửa deal khuyến mãi" : "Tạo deal mới"}</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 1, display: "flex", flexDirection: "column", gap: 2 }}>
            <TextField fullWidth label="Tên deal *" name="title"
              value={formik.values.title} onChange={formik.handleChange}
              error={formik.touched.title && Boolean(formik.errors.title)}
              helperText={formik.touched.title && formik.errors.title} />
            <TextField fullWidth label="Giảm giá (%) *" name="discountPercent" type="number"
              value={formik.values.discountPercent} onChange={formik.handleChange}
              inputProps={{ min: 1, max: 100 }}
              error={formik.touched.discountPercent && Boolean(formik.errors.discountPercent)}
              helperText={formik.touched.discountPercent && formik.errors.discountPercent} />
            <TextField fullWidth label="Ngày bắt đầu *" name="startDate" type="datetime-local"
              value={formik.values.startDate} onChange={formik.handleChange}
              InputLabelProps={{ shrink: true }}
              error={formik.touched.startDate && Boolean(formik.errors.startDate)} />
            <TextField fullWidth label="Ngày kết thúc *" name="endDate" type="datetime-local"
              value={formik.values.endDate} onChange={formik.handleChange}
              InputLabelProps={{ shrink: true }}
              error={formik.touched.endDate && Boolean(formik.errors.endDate)} />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
          <Button onClick={() => setFormOpen(false)}>Hủy</Button>
          <Button variant="contained" onClick={formik.handleSubmit} disabled={saving}>
            {saving ? "Đang lưu..." : editId ? "Cập nhật" : "Tạo deal"}
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteId)} onClose={() => setDeleteId(null)}
        onConfirm={handleDelete} title="Xóa deal"
        message="Bạn có chắc muốn xóa deal khuyến mãi này?" confirmText="Xóa" />
    </Box>
  );
};

export default AdminDealManagement;
