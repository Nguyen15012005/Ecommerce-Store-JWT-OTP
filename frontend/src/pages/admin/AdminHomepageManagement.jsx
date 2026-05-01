import React, { useEffect, useState } from "react";
import { Box, Typography, Paper, Button, Grid, IconButton, Chip } from "@mui/material";
import { Add, Delete, DragIndicator } from "@mui/icons-material";
import { adminApi } from "../../api/adminApi";
import ImageUploader from "../../components/common/ImageUploader";
import { toast } from "react-toastify";

const AdminHomepageManagement = () => {
  const [banners, setBanners] = useState([]);
  const [images, setImages] = useState([]);
  const [uploading, setUploading] = useState(false);

  const load = async () => {
    try {
      const res = await adminApi.getBanners();
      setBanners(res.data || []);
    } catch {
      setBanners([
        { id: 1, url: "https://picsum.photos/seed/banner1/1200/400", title: "Banner Tháng 5", active: true, order: 1 },
        { id: 2, url: "https://picsum.photos/seed/banner2/1200/400", title: "Flash Sale Weekend", active: true, order: 2 },
      ]);
    }
  };

  useEffect(() => { load(); }, []);

  const handleUpload = async () => {
    if (!images.length) { toast.error("Chọn ảnh trước"); return; }
    setUploading(true);
    try {
      const fd = new FormData();
      images.forEach((img) => { if (img.file) fd.append("banners", img.file); });
      await adminApi.uploadBanner(fd);
      toast.success("Upload banner thành công!");
      setImages([]);
      load();
    } catch { toast.error("Upload thất bại"); }
    finally { setUploading(false); }
  };

  const handleDelete = async (id) => {
    try { await adminApi.deleteBanner(id); toast.success("Đã xóa banner!"); load(); }
    catch { toast.error("Xóa thất bại"); }
  };

  return (
    <Box>
      <Typography variant="h5" fontWeight={800} mb={3}>Quản lý trang chủ</Typography>

      {/* Upload Section */}
      <Paper elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3, p: 3, mb: 3 }}>
        <Typography variant="h6" fontWeight={700} mb={2}>Thêm banner mới</Typography>
        <ImageUploader images={images} onChange={setImages} maxFiles={3} />
        <Button variant="contained" onClick={handleUpload} disabled={uploading || images.length === 0} sx={{ mt: 2, background: "linear-gradient(135deg, #E53935, #FF7043)" }}>
          {uploading ? "Đang upload..." : "Upload banner"}
        </Button>
      </Paper>

      {/* Existing Banners */}
      <Paper elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3, p: 3 }}>
        <Typography variant="h6" fontWeight={700} mb={2}>Banner hiện tại ({banners.length})</Typography>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {banners.map((banner) => (
            <Box key={banner.id} sx={{
              display: "flex", gap: 2, alignItems: "center",
              p: 2, border: "1px solid", borderColor: "divider", borderRadius: 2,
            }}>
              <DragIndicator color="action" sx={{ cursor: "grab" }} />
              <Box component="img" src={banner.url} alt={banner.title} sx={{ width: 180, height: 60, objectFit: "cover", borderRadius: 1, flexShrink: 0 }} />
              <Box sx={{ flex: 1 }}>
                <Typography variant="body2" fontWeight={600}>{banner.title || `Banner #${banner.id}`}</Typography>
                <Chip label={`Thứ tự: ${banner.order}`} size="small" sx={{ mr: 1 }} />
                <Chip label={banner.active ? "Hiển thị" : "Ẩn"} color={banner.active ? "success" : "default"} size="small" />
              </Box>
              <IconButton color="error" onClick={() => handleDelete(banner.id)}><Delete /></IconButton>
            </Box>
          ))}
        </Box>
      </Paper>
    </Box>
  );
};

export default AdminHomepageManagement;
