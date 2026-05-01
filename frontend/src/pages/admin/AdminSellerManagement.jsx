import React, { useEffect, useState } from "react";
import {
  Box, Typography, Paper, Table, TableHead, TableRow, TableCell,
  TableBody, TableContainer, Button, Chip, Avatar, IconButton, TextField,
  InputAdornment, Pagination, Tabs, Tab,
} from "@mui/material";
import { Search, CheckCircle, Block, Visibility } from "@mui/icons-material";
import { adminApi } from "../../api/adminApi";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import { TableSkeleton } from "../../components/common/LoadingSkeleton";
import EmptyState from "../../components/common/EmptyState";
import { toast } from "react-toastify";

const AdminSellerManagement = () => {
  const [sellers, setSellers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [dialog, setDialog] = useState({ open: false, id: null, type: "" });
  const [processing, setProcessing] = useState(false);

  const statusFilter = [null, "PENDING", "ACTIVE", "BLOCKED"][tab];

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getAllSellers({ page: page - 1, size: 10, status: statusFilter, q: search });
      const data = res.data;
      setSellers(data.content || data || []);
      setTotalPages(data.totalPages || 1);
    } catch {
      // Mock data
      setSellers([
        { id: 1, sellerName: "Shop Thời Trang ABC", email: "abc@shop.vn", mobile: "0901234567", status: "ACTIVE", totalProducts: 45, totalRevenue: 28000000, createdAt: "2026-01-15" },
        { id: 2, sellerName: "Electronics Plus", email: "plus@elec.vn", mobile: "0912345678", status: "PENDING", totalProducts: 12, totalRevenue: 0, createdAt: "2026-04-20" },
        { id: 3, sellerName: "Đồ Gia Dụng XYZ", email: "xyz@home.vn", mobile: "0923456789", status: "BLOCKED", totalProducts: 8, totalRevenue: 5200000, createdAt: "2025-11-10" },
      ]);
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, [tab, page, search]);

  const handleAction = async () => {
    setProcessing(true);
    try {
      if (dialog.type === "approve") await adminApi.approveSeller(dialog.id);
      else if (dialog.type === "block") await adminApi.blockSeller(dialog.id);
      else await adminApi.unblockSeller(dialog.id);
      toast.success("Cập nhật thành công!");
      setDialog({ open: false, id: null, type: "" });
      load();
    } catch { toast.error("Thao tác thất bại"); }
    finally { setProcessing(false); }
  };

  const statusChip = (s) => ({
    ACTIVE: <Chip label="Hoạt động" color="success" size="small" />,
    PENDING: <Chip label="Chờ duyệt" color="warning" size="small" />,
    BLOCKED: <Chip label="Bị khóa" color="error" size="small" />,
  }[s] || <Chip label={s} size="small" />);

  return (
    <Box>
      <Typography variant="h5" fontWeight={800} mb={3}>Quản lý người bán</Typography>

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2, borderBottom: 1, borderColor: "divider" }}>
        {["Tất cả", "Chờ duyệt", "Hoạt động", "Bị khóa"].map((l) => <Tab key={l} label={l} />)}
      </Tabs>

      <Paper elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3 }}>
        <Box sx={{ p: 2, borderBottom: "1px solid", borderColor: "divider" }}>
          <TextField size="small" placeholder="Tìm người bán..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            InputProps={{ startAdornment: <InputAdornment position="start"><Search fontSize="small" /></InputAdornment> }} sx={{ width: 280 }} />
        </Box>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Người bán</TableCell>
                <TableCell>Liên hệ</TableCell>
                <TableCell align="center">Sản phẩm</TableCell>
                <TableCell align="right">Doanh thu</TableCell>
                <TableCell align="center">Trạng thái</TableCell>
                <TableCell align="center">Thao tác</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? <TableRow><TableCell colSpan={6}><TableSkeleton rows={5} cols={6} /></TableCell></TableRow>
                : sellers.length === 0 ? <TableRow><TableCell colSpan={6}><EmptyState type="default" title="Không có người bán nào" /></TableCell></TableRow>
                : sellers.map((seller) => (
                  <TableRow key={seller.id} hover>
                    <TableCell>
                      <Box sx={{ display: "flex", gap: 1.5, alignItems: "center" }}>
                        <Avatar sx={{ bgcolor: "primary.main" }}>{seller.sellerName?.[0]}</Avatar>
                        <Box>
                          <Typography variant="body2" fontWeight={700}>{seller.sellerName}</Typography>
                          <Typography variant="caption" color="text.secondary">Từ {new Date(seller.createdAt).toLocaleDateString("vi-VN")}</Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="caption" display="block">{seller.email}</Typography>
                      <Typography variant="caption" color="text.secondary">{seller.mobile}</Typography>
                    </TableCell>
                    <TableCell align="center"><Chip label={seller.totalProducts} size="small" /></TableCell>
                    <TableCell align="right"><Typography variant="body2" fontWeight={700} color="primary.main">{seller.totalRevenue?.toLocaleString("vi")}đ</Typography></TableCell>
                    <TableCell align="center">{statusChip(seller.status)}</TableCell>
                    <TableCell align="center">
                      <Box sx={{ display: "flex", gap: 0.5, justifyContent: "center" }}>
                        {seller.status === "PENDING" && (
                          <Button size="small" variant="contained" color="success" startIcon={<CheckCircle />}
                            onClick={() => setDialog({ open: true, id: seller.id, type: "approve" })}>Duyệt</Button>
                        )}
                        {seller.status === "ACTIVE" && (
                          <Button size="small" variant="outlined" color="error" startIcon={<Block />}
                            onClick={() => setDialog({ open: true, id: seller.id, type: "block" })}>Khóa</Button>
                        )}
                        {seller.status === "BLOCKED" && (
                          <Button size="small" variant="outlined" color="success"
                            onClick={() => setDialog({ open: true, id: seller.id, type: "unblock" })}>Mở khóa</Button>
                        )}
                      </Box>
                    </TableCell>
                  </TableRow>
                ))
              }
            </TableBody>
          </Table>
        </TableContainer>
        {totalPages > 1 && <Box sx={{ p: 2, display: "flex", justifyContent: "center" }}><Pagination count={totalPages} page={page} onChange={(_, p) => setPage(p)} color="primary" /></Box>}
      </Paper>

      <ConfirmDialog open={dialog.open} onClose={() => setDialog({ open: false, id: null, type: "" })}
        onConfirm={handleAction} loading={processing}
        title={dialog.type === "approve" ? "Duyệt người bán" : dialog.type === "block" ? "Khóa người bán" : "Mở khóa người bán"}
        message="Xác nhận thực hiện hành động này?"
        confirmColor={dialog.type === "block" ? "error" : "primary"}
      />
    </Box>
  );
};

export default AdminSellerManagement;
