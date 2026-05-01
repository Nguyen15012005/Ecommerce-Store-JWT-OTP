import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box, Typography, Paper, Button, TextField, InputAdornment,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Avatar, Chip, IconButton, Pagination, MenuItem, Select, FormControl, InputLabel,
} from "@mui/material";
import { Add, Search, Edit, Delete, Visibility } from "@mui/icons-material";
import { sellerProductApi } from "../../api/productApi";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import { toast } from "react-toastify";
import { TableSkeleton } from "../../components/common/LoadingSkeleton";
import EmptyState from "../../components/common/EmptyState";

const formatPrice = (p) => p?.toLocaleString("vi-VN", { style: "currency", currency: "VND" }) || "0 ₫";

const SellerProductList = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await sellerProductApi.getMyProducts({ page: page - 1, size: 10, q: search });
      const data = res.data;
      setProducts(data.content || data || []);
      setTotalPages(data.totalPages || 1);
    } catch { toast.error("Tải danh sách sản phẩm thất bại"); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [page, search]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await sellerProductApi.deleteProduct(deleteId);
      toast.success("Đã xóa sản phẩm");
      setDeleteId(null);
      load();
    } catch { toast.error("Xóa sản phẩm thất bại"); }
    finally { setDeleting(false); }
  };

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3, flexWrap: "wrap", gap: 2 }}>
        <Typography variant="h5" fontWeight={800}>Quản lý sản phẩm</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => navigate("/seller/products/add")}
          sx={{ background: "linear-gradient(135deg, #E53935, #FF7043)" }}>
          Thêm sản phẩm mới
        </Button>
      </Box>

      <Paper elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3 }}>
        {/* Search + Filter Bar */}
        <Box sx={{ p: 2, display: "flex", gap: 2, flexWrap: "wrap", borderBottom: "1px solid", borderColor: "divider" }}>
          <TextField size="small" placeholder="Tìm kiếm sản phẩm..."
            value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            InputProps={{ startAdornment: <InputAdornment position="start"><Search fontSize="small" /></InputAdornment> }}
            sx={{ flex: 1, minWidth: 220 }}
          />
        </Box>

        {/* Table */}
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Sản phẩm</TableCell>
                <TableCell align="right">Giá bán</TableCell>
                <TableCell align="right">Tồn kho</TableCell>
                <TableCell align="center">Trạng thái</TableCell>
                <TableCell align="center">Thao tác</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5}><TableSkeleton rows={5} cols={5} /></TableCell>
                </TableRow>
              ) : products.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5}>
                    <EmptyState type="search" title="Không có sản phẩm nào"
                      actionLabel="Thêm sản phẩm" onAction={() => navigate("/seller/products/add")} />
                  </TableCell>
                </TableRow>
              ) : (
                products.map((product) => (
                  <TableRow key={product.id} hover>
                    <TableCell>
                      <Box sx={{ display: "flex", gap: 1.5, alignItems: "center" }}>
                        <Avatar variant="rounded" src={product.images?.[0]} sx={{ width: 48, height: 48, bgcolor: "grey.100" }} />
                        <Box>
                          <Typography variant="body2" fontWeight={600} noWrap sx={{ maxWidth: 280 }}>{product.title}</Typography>
                          <Typography variant="caption" color="text.secondary">{product.category?.name}</Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" fontWeight={700} color="primary.main">{formatPrice(product.sellingPrice)}</Typography>
                      {product.mrpPrice && <Typography variant="caption" color="text.secondary" display="block" sx={{ textDecoration: "line-through" }}>{formatPrice(product.mrpPrice)}</Typography>}
                    </TableCell>
                    <TableCell align="right">
                      <Chip label={product.quantity} size="small" color={product.quantity > 10 ? "success" : product.quantity > 0 ? "warning" : "error"} />
                    </TableCell>
                    <TableCell align="center">
                      <Chip label={product.active !== false ? "Đang bán" : "Tạm ẩn"} size="small" color={product.active !== false ? "success" : "default"} />
                    </TableCell>
                    <TableCell align="center">
                      <Box sx={{ display: "flex", justifyContent: "center", gap: 0.5 }}>
                        <IconButton size="small" color="info" onClick={() => navigate(`/products/${product.id}`)} title="Xem">
                          <Visibility fontSize="small" />
                        </IconButton>
                        <IconButton size="small" color="primary" onClick={() => navigate(`/seller/products/edit/${product.id}`)} title="Sửa">
                          <Edit fontSize="small" />
                        </IconButton>
                        <IconButton size="small" color="error" onClick={() => setDeleteId(product.id)} title="Xóa">
                          <Delete fontSize="small" />
                        </IconButton>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {totalPages > 1 && (
          <Box sx={{ p: 2, display: "flex", justifyContent: "center" }}>
            <Pagination count={totalPages} page={page} onChange={(_, p) => setPage(p)} color="primary" shape="rounded" />
          </Box>
        )}
      </Paper>

      <ConfirmDialog
        open={Boolean(deleteId)} onClose={() => setDeleteId(null)} onConfirm={handleDelete}
        title="Xóa sản phẩm" message="Bạn có chắc muốn xóa sản phẩm này? Hành động không thể hoàn tác."
        confirmText="Xóa" loading={deleting}
      />
    </Box>
  );
};

export default SellerProductList;
