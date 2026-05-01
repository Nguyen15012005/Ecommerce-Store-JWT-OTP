import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import {
  Box, Typography, Paper, Stepper, Step, StepLabel, Button,
  Grid, TextField, MenuItem, Select, FormControl, InputLabel,
  CircularProgress, Divider,
} from "@mui/material";
import { ArrowBack, ArrowForward, Check } from "@mui/icons-material";
import { sellerProductApi } from "../../api/productApi";
import { productApi } from "../../api/productApi";
import ImageUploader from "../../components/common/ImageUploader";
import { toast } from "react-toastify";

const steps = ["Thông tin cơ bản", "Hình ảnh", "Giá & Tồn kho", "Xem trước & Lưu"];

const AddProductPage = () => {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [images, setImages] = useState([]);
  const [categories, setCategories] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    productApi.getCategories().then((r) => setCategories(r.data || [])).catch(() => {});
  }, []);

  const formik = useFormik({
    initialValues: {
      title: "", description: "", categoryId: "", brand: "",
      sellingPrice: "", mrpPrice: "", discountPercent: "", quantity: "",
      color: "", size: "",
    },
    validationSchema: Yup.object({
      title: Yup.string().min(5, "Tên tối thiểu 5 ký tự").required("Tên sản phẩm là bắt buộc"),
      description: Yup.string().min(20, "Mô tả tối thiểu 20 ký tự").required("Mô tả là bắt buộc"),
      categoryId: Yup.string().required("Chọn danh mục"),
      sellingPrice: Yup.number().positive("Giá phải lớn hơn 0").required("Giá bán là bắt buộc"),
      mrpPrice: Yup.number().positive("Giá phải lớn hơn 0").required("Giá gốc là bắt buộc"),
      quantity: Yup.number().integer().min(0).required("Số lượng là bắt buộc"),
    }),
    onSubmit: async (values) => {
      if (images.length === 0) { toast.error("Vui lòng thêm ít nhất 1 ảnh sản phẩm"); return; }
      setSubmitting(true);
      try {
        // Upload images first
        const formData = new FormData();
        images.forEach((img) => { if (img.file) formData.append("images", img.file); });
        let imageUrls = [];
        try {
          const imgRes = await sellerProductApi.uploadImages(formData);
          imageUrls = imgRes.data;
        } catch { imageUrls = images.map((i) => i.preview || i.url).filter(Boolean); }

        await sellerProductApi.createProduct({ ...values, images: imageUrls });
        toast.success("Thêm sản phẩm thành công!");
        navigate("/seller/products");
      } catch (err) {
        toast.error(err.response?.data?.message || "Thêm sản phẩm thất bại");
      } finally { setSubmitting(false); }
    },
  });

  const handleNext = async () => {
    if (activeStep === 0) {
      const step0Fields = ["title", "description", "categoryId"];
      // setTouched + validateForm together, await the actual errors
      const errors = await formik.validateForm();
      formik.setTouched(step0Fields.reduce((a, k) => ({ ...a, [k]: true }), {}));
      if (step0Fields.some((k) => errors[k])) return;
    }
    if (activeStep === 1 && images.length === 0) {
      toast.error("Vui lòng thêm ít nhất 1 ảnh"); return;
    }
    if (activeStep === 2) {
      const step2Fields = ["sellingPrice", "mrpPrice", "quantity"];
      const errors = await formik.validateForm();
      formik.setTouched(step2Fields.reduce((a, k) => ({ ...a, [k]: true }), {}));
      if (step2Fields.some((k) => errors[k])) return;
    }
    if (activeStep === steps.length - 1) { formik.handleSubmit(); return; }
    setActiveStep((s) => s + 1);
  };

  return (
    <Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 3 }}>
        <Button startIcon={<ArrowBack />} onClick={() => navigate("/seller/products")} variant="outlined" size="small">
          Quay lại
        </Button>
        <Typography variant="h5" fontWeight={800}>Thêm sản phẩm mới</Typography>
      </Box>

      <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
        {steps.map((label) => <Step key={label}><StepLabel>{label}</StepLabel></Step>)}
      </Stepper>

      <Paper elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3, p: 3 }}>
        {/* Step 0: Basic Info */}
        {activeStep === 0 && (
          <Grid container spacing={2.5}>
            <Grid item xs={12}>
              <Typography variant="h6" fontWeight={700} mb={1.5}>Thông tin cơ bản</Typography>
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Tên sản phẩm *" name="title"
                value={formik.values.title} onChange={formik.handleChange} onBlur={formik.handleBlur}
                error={formik.touched.title && Boolean(formik.errors.title)}
                helperText={formik.touched.title && formik.errors.title}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth multiline rows={4} label="Mô tả sản phẩm *" name="description"
                value={formik.values.description} onChange={formik.handleChange} onBlur={formik.handleBlur}
                error={formik.touched.description && Boolean(formik.errors.description)}
                helperText={formik.touched.description && formik.errors.description}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth error={formik.touched.categoryId && Boolean(formik.errors.categoryId)}>
                <InputLabel>Danh mục *</InputLabel>
                <Select name="categoryId" value={formik.values.categoryId} label="Danh mục *"
                  onChange={formik.handleChange} onBlur={formik.handleBlur}>
                  {categories.map((c) => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Thương hiệu" name="brand"
                value={formik.values.brand} onChange={formik.handleChange} />
            </Grid>
            <Grid item xs={6}>
              <TextField fullWidth label="Màu sắc" name="color"
                value={formik.values.color} onChange={formik.handleChange} />
            </Grid>
            <Grid item xs={6}>
              <TextField fullWidth label="Kích thước" name="size"
                value={formik.values.size} onChange={formik.handleChange} />
            </Grid>
          </Grid>
        )}

        {/* Step 1: Images */}
        {activeStep === 1 && (
          <Box>
            <Typography variant="h6" fontWeight={700} mb={2}>Hình ảnh sản phẩm</Typography>
            <ImageUploader images={images} onChange={setImages} maxFiles={5} />
          </Box>
        )}

        {/* Step 2: Price */}
        {activeStep === 2 && (
          <Grid container spacing={2.5}>
            <Grid item xs={12}>
              <Typography variant="h6" fontWeight={700} mb={1.5}>Giá bán & Tồn kho</Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField fullWidth label="Giá gốc (đ) *" name="mrpPrice" type="number"
                value={formik.values.mrpPrice} onChange={formik.handleChange} onBlur={formik.handleBlur}
                error={formik.touched.mrpPrice && Boolean(formik.errors.mrpPrice)}
                helperText={formik.touched.mrpPrice && formik.errors.mrpPrice}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField fullWidth label="Giá bán (đ) *" name="sellingPrice" type="number"
                value={formik.values.sellingPrice} onChange={formik.handleChange} onBlur={formik.handleBlur}
                error={formik.touched.sellingPrice && Boolean(formik.errors.sellingPrice)}
                helperText={formik.touched.sellingPrice && formik.errors.sellingPrice}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField fullWidth label="Tồn kho *" name="quantity" type="number"
                value={formik.values.quantity} onChange={formik.handleChange} onBlur={formik.handleBlur}
                error={formik.touched.quantity && Boolean(formik.errors.quantity)}
                helperText={formik.touched.quantity && formik.errors.quantity}
              />
            </Grid>
            {formik.values.mrpPrice && formik.values.sellingPrice && (
              <Grid item xs={12}>
                <Box sx={{ p: 2, bgcolor: "rgba(229,57,53,0.05)", borderRadius: 2 }}>
                  <Typography variant="body2" fontWeight={600}>
                    Giảm giá: {Math.max(0, Math.round((1 - formik.values.sellingPrice / formik.values.mrpPrice) * 100))}%
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Khách hàng tiết kiệm: {(formik.values.mrpPrice - formik.values.sellingPrice).toLocaleString("vi")}đ
                  </Typography>
                </Box>
              </Grid>
            )}
          </Grid>
        )}

        {/* Step 3: Preview */}
        {activeStep === 3 && (
          <Box>
            <Typography variant="h6" fontWeight={700} mb={2}>Xem trước sản phẩm</Typography>
            {images[0] && <Box component="img" src={images[0].preview} alt="" sx={{ width: 200, height: 200, objectFit: "contain", borderRadius: 2, border: "1px solid", borderColor: "divider", mb: 2 }} />}
            <Typography variant="h5" fontWeight={700}>{formik.values.title}</Typography>
            <Typography variant="body2" color="text.secondary" mt={1}>{formik.values.description}</Typography>
            <Box sx={{ display: "flex", gap: 3, mt: 2 }}>
              <Box>
                <Typography variant="caption" color="text.secondary">Giá bán</Typography>
                <Typography variant="h5" fontWeight={800} color="primary.main">{Number(formik.values.sellingPrice).toLocaleString("vi")}đ</Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">Tồn kho</Typography>
                <Typography variant="h5" fontWeight={800}>{formik.values.quantity}</Typography>
              </Box>
            </Box>
          </Box>
        )}

        {/* Navigation */}
        <Box sx={{ display: "flex", justifyContent: "space-between", mt: 4, pt: 2, borderTop: "1px solid", borderColor: "divider" }}>
          <Button variant="outlined" onClick={() => setActiveStep((s) => s - 1)} disabled={activeStep === 0} startIcon={<ArrowBack />}>
            Quay lại
          </Button>
          <Button variant="contained" onClick={handleNext} disabled={submitting}
            endIcon={activeStep === steps.length - 1 ? (submitting ? <CircularProgress size={16} color="inherit" /> : <Check />) : <ArrowForward />}
            sx={{ background: "linear-gradient(135deg, #E53935, #FF7043)" }}>
            {activeStep === steps.length - 1 ? (submitting ? "Đang lưu..." : "Lưu sản phẩm") : "Tiếp theo"}
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};

export default AddProductPage;
