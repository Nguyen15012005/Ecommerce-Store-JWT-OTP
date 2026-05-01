import React, { useEffect, useState } from "react";
import {
  Box, Typography, Paper, Button, Table, TableHead, TableRow, TableCell,
  TableBody, TableContainer, IconButton, Dialog, DialogTitle, DialogContent,
  DialogActions, TextField, Grid,
} from "@mui/material";
import { Add, Edit, Delete, Category } from "@mui/icons-material";
import { useFormik } from "formik";
import * as Yup from "yup";
import { adminApi } from "../../api/adminApi";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import { toast } from "react-toastify";

const AdminCategoryManagement = () => {
  const [categories, setCategories] = useState([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const res = await adminApi.getCategories();
      setCategories(res.data || []);
    } catch {
      setCategories([
        { id: 1, name: "Thời trang nam", description: "Quần áo, phụ kiện nam", productCount: 234 },
        { id: 2, name: "Thời trang nữ", description: "Quần áo, phụ kiện nữ", productCount: 312 },
        { id: 3, name: "Điện tử", description: "Điện thoại, laptop, tablet", productCount: 189 },
        { id: 4, name: "Gia dụng", description: "Đồ dùng nhà bếp và gia đình", productCount: 145 },
        { id: 5, name: "Thể thao", description: "Dụng cụ và quần áo thể thao", productCount: 98 },
      ]);
    }
  };

  useEffect(() => { load(); }, []);

  const formik = useFormik({
    initialValues: { name: "", description: "" },
    validationSchema: Yup.object({
      name: Yup.string().min(2, "Tên tối thiểu 2 ký tự").required("Tên danh mục là bắt buộc"),
    }),
    onSubmit: async (values, { resetForm }) => {
      setSaving(true);
      try {
        if (editId) await adminApi.updateCategory(editId, values);
        else await adminApi.createCategory(values);
        toast.success(editId ? "Cập nhật danh mục thành công!" : "Tạo danh mục thành công!");
        setFormOpen(false);
        resetForm();
        setEditId(null);
        load();
      } catch { toast.error("Thao tác thất bại"); }
      finally { setSaving(false); }
    },
  });

  const handleEdit = (cat) => {
    setEditId(cat.id);
    formik.setValues({ name: cat.name, description: cat.description || "" });
    setFormOpen(true);
  };

  const handleDelete = async () => {
    try {
      await adminApi.deleteCategory(deleteId);
      toast.success("Đã xóa danh mục!");
      setDeleteId(null);
      load();
    } catch { toast.error("Xóa thất bại. Có thể danh mục đang có sản phẩm."); }
  };

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <Typography variant="h5" fontWeight={800}>Quản lý danh mục</Typography>
        <Button variant="contained" startIcon={<Add />}
          onClick={() => { setEditId(null); formik.resetForm(); setFormOpen(true); }}
          sx={{ background: "linear-gradient(135deg, #E53935, #FF7043)" }}>
          Thêm danh mục
        </Button>
      </Box>

      <Paper elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3 }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>#</TableCell>
                <TableCell>Tên danh mục</TableCell>
                <TableCell>Mô tả</TableCell>
                <TableCell align="center">Sản phẩm</TableCell>
                <TableCell align="center">Thao tác</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {categories.map((cat, i) => (
                <TableRow key={cat.id} hover>
                  <TableCell>{i + 1}</TableCell>
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Box sx={{ p: 0.8, borderRadius: 1.5, bgcolor: "rgba(229,57,53,0.1)" }}>
                        <Category fontSize="small" color="primary" />
                      </Box>
                      <Typography variant="body2" fontWeight={700}>{cat.name}</Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" color="text.secondary">{cat.description || "—"}</Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Typography variant="body2" fontWeight={600}>{cat.productCount || 0}</Typography>
                  </TableCell>
                  <TableCell align="center">
                    <IconButton size="small" color="primary" onClick={() => handleEdit(cat)}>
                      <Edit fontSize="small" />
                    </IconButton>
                    <IconButton size="small" color="error" onClick={() => setDeleteId(cat.id)}>
                      <Delete fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Form Dialog */}
      <Dialog open={formOpen} onClose={() => setFormOpen(false)} maxWidth="xs" fullWidth
        PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle fontWeight={700}>{editId ? "Sửa danh mục" : "Thêm danh mục mới"}</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 1, display: "flex", flexDirection: "column", gap: 2 }}>
            <TextField fullWidth label="Tên danh mục *" name="name"
              value={formik.values.name} onChange={formik.handleChange}
              error={formik.touched.name && Boolean(formik.errors.name)}
              helperText={formik.touched.name && formik.errors.name} />
            <TextField fullWidth label="Mô tả" name="description" multiline rows={2}
              value={formik.values.description} onChange={formik.handleChange} />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
          <Button onClick={() => setFormOpen(false)}>Hủy</Button>
          <Button variant="contained" onClick={formik.handleSubmit} disabled={saving}>
            {saving ? "Đang lưu..." : editId ? "Cập nhật" : "Tạo mới"}
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteId)} onClose={() => setDeleteId(null)}
        onConfirm={handleDelete} title="Xóa danh mục"
        message="Bạn có chắc muốn xóa danh mục này? Chỉ xóa được nếu không có sản phẩm."
        confirmText="Xóa" />
    </Box>
  );
};

export default AdminCategoryManagement;
