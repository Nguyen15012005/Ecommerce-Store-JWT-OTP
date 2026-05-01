import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import {
  Box, Typography, Paper, Button, Grid, TextField, MenuItem,
  Select, FormControl, InputLabel, CircularProgress,
} from "@mui/material";
import { ArrowBack, Save } from "@mui/icons-material";
import { sellerProductApi, productApi } from "../../api/productApi";
import ImageUploader from "../../components/common/ImageUploader";
import { toast } from "react-toastify";
import { DetailSkeleton } from "../../components/common/LoadingSkeleton";

const EditProductPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const formik = useFormik({
    initialValues: { title: "", description: "", categoryId: "", brand: "", sellingPrice: "", mrpPrice: "", quantity: "", color: "", size: "" },
    validationSchema: Yup.object({
      title: Yup.string().min(5).required("Tên sản phẩm là bắt buộc"),
      sellingPrice: Yup.number().positive().required("Giá bán là bắt buộc"),
      mrpPrice: Yup.number().positive().required("Giá gốc là bắt buộc"),
      quantity: Yup.number().min(0).required("Số lượng là bắt buộc"),
    }),
    onSubmit: async (values) => {
      setSubmitting(true);
      try {
        let imageUrls = images.map((i) => i.url || i.preview || i).filter((i) => typeof i === "string");
        const newFiles = images.filter((i) => i.file);
        if (newFiles.length > 0) {
          const fd = new FormData();
          newFiles.forEach((img) => fd.append("images", img.file));
          const uploadRes = await sellerProductApi.uploadImages(fd);
          imageUrls = [...imageUrls, ...(uploadRes.data || [])];
        }
        await sellerProductApi.updateProduct(id, { ...values, images: imageUrls });
        toast.success("Cập nhật sản phẩm thành công!");
        navigate("/seller/products");
      } catch (err) {
        toast.error(err.response?.data?.message || "Cập nhật thất bại");
      } finally { setSubmitting(false); }
    },
  });

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      try {
        const [catRes, prodRes] = await Promise.all([productApi.getCategories(), productApi.getProductById(id)]);
        setCategories(catRes.data || []);
        const p = prodRes.data;
        formik.setValues({ title: p.title || "", description: p.description || "", categoryId: p.category?.id || "", brand: p.brand || "", sellingPrice: p.sellingPrice || "", mrpPrice: p.mrpPrice || "", quantity: p.quantity || "", color: p.color || "", size: p.size || "" });
        setImages((p.images || []).map((url) => ({ url, preview: url })));
      } catch { toast.error("Không thể tải thông tin sản phẩm"); }
      finally { setLoading(false); }
    };
    init();
  }, [id]);

  if (loading) return <DetailSkeleton />;

  return (
    <Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 3 }}>
        <Button startIcon={<ArrowBack />} onClick={() => navigate("/seller/products")} variant="outlined" size="small">Quay lại</Button>
        <Typography variant="h5" fontWeight={800}>Chỉnh sửa sản phẩm</Typography>
      </Box>
      <Box component="form" onSubmit={formik.handleSubmit}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Paper elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3, p: 3, mb: 3 }}>
              <Typography variant="h6" fontWeight={700} mb={2}>Thông tin cơ bản</Typography>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField fullWidth label="Tên sản phẩm *" name="title" value={formik.values.title} onChange={formik.handleChange}
                    error={formik.touched.title && Boolean(formik.errors.title)} helperText={formik.touched.title && formik.errors.title} />
                </Grid>
                <Grid item xs={12}>
                  <TextField fullWidth multiline rows={4} label="Mô tả *" name="description" value={formik.values.description} onChange={formik.handleChange} />
                </Grid>
                <Grid item xs={6}>
                  <FormControl fullWidth>
                    <InputLabel>Danh mục</InputLabel>
                    <Select name="categoryId" value={formik.values.categoryId} label="Danh mục" onChange={formik.handleChange}>
                      {categories.map((c) => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={6}>
                  <TextField fullWidth label="Thương hiệu" name="brand" value={formik.values.brand} onChange={formik.handleChange} />
                </Grid>
                <Grid item xs={4}>
                  <TextField fullWidth label="Giá gốc *" name="mrpPrice" type="number" value={formik.values.mrpPrice} onChange={formik.handleChange}
                    error={formik.touched.mrpPrice && Boolean(formik.errors.mrpPrice)} helperText={formik.touched.mrpPrice && formik.errors.mrpPrice} />
                </Grid>
                <Grid item xs={4}>
                  <TextField fullWidth label="Giá bán *" name="sellingPrice" type="number" value={formik.values.sellingPrice} onChange={formik.handleChange}
                    error={formik.touched.sellingPrice && Boolean(formik.errors.sellingPrice)} helperText={formik.touched.sellingPrice && formik.errors.sellingPrice} />
                </Grid>
                <Grid item xs={4}>
                  <TextField fullWidth label="Tồn kho *" name="quantity" type="number" value={formik.values.quantity} onChange={formik.handleChange}
                    error={formik.touched.quantity && Boolean(formik.errors.quantity)} helperText={formik.touched.quantity && formik.errors.quantity} />
                </Grid>
              </Grid>
            </Paper>
          </Grid>
          <Grid item xs={12} md={4}>
            <Paper elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3, p: 3, mb: 3 }}>
              <Typography variant="h6" fontWeight={700} mb={2}>Hình ảnh</Typography>
              <ImageUploader images={images} onChange={setImages} maxFiles={5} />
            </Paper>
          </Grid>
        </Grid>
        <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
          <Button type="submit" variant="contained" size="large" startIcon={submitting ? <CircularProgress size={18} color="inherit" /> : <Save />} disabled={submitting}
            sx={{ background: "linear-gradient(135deg, #E53935, #FF7043)", px: 4 }}>
            {submitting ? "Đang lưu..." : "Lưu thay đổi"}
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default EditProductPage;
