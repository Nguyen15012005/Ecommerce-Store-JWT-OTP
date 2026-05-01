import React, { useEffect, useState } from "react";
import {
  Box, Typography, Paper, Table, TableHead, TableRow, TableCell,
  TableBody, TableContainer, Button, Chip, Avatar, IconButton,
  TextField, InputAdornment, Pagination, Tabs, Tab,
} from "@mui/material";
import { Search, Block, CheckCircle } from "@mui/icons-material";
import { adminApi } from "../../api/adminApi";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import { TableSkeleton } from "../../components/common/LoadingSkeleton";
import EmptyState from "../../components/common/EmptyState";
import { toast } from "react-toastify";

const AdminUserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [dialog, setDialog] = useState({ open: false, id: null, type: "" });
  const [processing, setProcessing] = useState(false);

  const statusFilter = [null, "ACTIVE", "BLOCKED"][tab];

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getAllUsers({ page: page - 1, size: 10, status: statusFilter, q: search });
      const data = res.data;
      setUsers(data.content || data || []);
      setTotalPages(data.totalPages || 1);
    } catch {
      setUsers([
        { id: 1, fullName: "Nguyễn Văn An", email: "an@gmail.com", mobile: "0901234567", role: "CUSTOMER", status: "ACTIVE", createdAt: "2026-01-10", orderCount: 12 },
        { id: 2, fullName: "Trần Thị Bình", email: "binh@gmail.com", mobile: "0912345678", role: "CUSTOMER", status: "ACTIVE", createdAt: "2026-02-15", orderCount: 5 },
        { id: 3, fullName: "Lê Văn Cường", email: "cuong@gmail.com", mobile: "0923456789", role: "CUSTOMER", status: "BLOCKED", createdAt: "2025-12-01", orderCount: 0 },
      ]);
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, [tab, page, search]);

  const handleAction = async () => {
    setProcessing(true);
    try {
      if (dialog.type === "block") await adminApi.blockUser(dialog.id);
      else await adminApi.unblockUser(dialog.id);
      toast.success("Cập nhật thành công!");
      setDialog({ open: false, id: null, type: "" });
      load();
    } catch { toast.error("Thao tác thất bại"); }
    finally { setProcessing(false); }
  };

  return (
    <Box>
      <Typography variant="h5" fontWeight={800} mb={3}>Quản lý người dùng</Typography>

      <Tabs value={tab} onChange={(_, v) => { setTab(v); setPage(1); }}
        sx={{ mb: 2, borderBottom: 1, borderColor: "divider" }}>
        {["Tất cả", "Hoạt động", "Bị khóa"].map((l) => <Tab key={l} label={l} />)}
      </Tabs>

      <Paper elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3 }}>
        <Box sx={{ p: 2, borderBottom: "1px solid", borderColor: "divider" }}>
          <TextField size="small" placeholder="Tìm theo tên, email..."
            value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            InputProps={{ startAdornment: <InputAdornment position="start"><Search fontSize="small" /></InputAdornment> }}
            sx={{ width: 300 }} />
        </Box>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Người dùng</TableCell>
                <TableCell>Liên hệ</TableCell>
                <TableCell align="center">Vai trò</TableCell>
                <TableCell align="center">Đơn hàng</TableCell>
                <TableCell align="center">Ngày đăng ký</TableCell>
                <TableCell align="center">Trạng thái</TableCell>
                <TableCell align="center">Thao tác</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7}><TableSkeleton rows={5} cols={7} /></TableCell>
                </TableRow>
              ) : users.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7}>
                    <EmptyState type="search" title="Không có người dùng nào" />
                  </TableCell>
                </TableRow>
              ) : users.map((user) => (
                <TableRow key={user.id} hover>
                  <TableCell>
                    <Box sx={{ display: "flex", gap: 1.5, alignItems: "center" }}>
                      <Avatar sx={{ bgcolor: "primary.light", width: 36, height: 36, fontSize: 14 }}>
                        {user.fullName?.[0]}
                      </Avatar>
                      <Typography variant="body2" fontWeight={600}>{user.fullName}</Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant="caption" display="block">{user.email}</Typography>
                    <Typography variant="caption" color="text.secondary">{user.mobile}</Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Chip
                      label={user.role === "CUSTOMER" ? "Khách hàng" : user.role}
                      size="small"
                      color={user.role === "CUSTOMER" ? "default" : "primary"}
                    />
                  </TableCell>
                  <TableCell align="center">
                    <Typography variant="body2" fontWeight={600}>{user.orderCount || 0}</Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Typography variant="caption">
                      {new Date(user.createdAt).toLocaleDateString("vi-VN")}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Chip
                      label={user.status === "ACTIVE" ? "Hoạt động" : "Bị khóa"}
                      color={user.status === "ACTIVE" ? "success" : "error"}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="center">
                    {user.status === "ACTIVE" ? (
                      <Button size="small" variant="outlined" color="error" startIcon={<Block />}
                        onClick={() => setDialog({ open: true, id: user.id, type: "block" })}>
                        Khóa
                      </Button>
                    ) : (
                      <Button size="small" variant="outlined" color="success" startIcon={<CheckCircle />}
                        onClick={() => setDialog({ open: true, id: user.id, type: "unblock" })}>
                        Mở khóa
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {totalPages > 1 && (
          <Box sx={{ p: 2, display: "flex", justifyContent: "center" }}>
            <Pagination count={totalPages} page={page}
              onChange={(_, p) => setPage(p)} color="primary" shape="rounded" />
          </Box>
        )}
      </Paper>

      <ConfirmDialog
        open={dialog.open}
        onClose={() => setDialog({ open: false, id: null, type: "" })}
        onConfirm={handleAction}
        loading={processing}
        title={dialog.type === "block" ? "Khóa tài khoản" : "Mở khóa tài khoản"}
        message={dialog.type === "block" ? "Người dùng sẽ không thể đăng nhập. Bạn có chắc?" : "Người dùng sẽ có thể đăng nhập trở lại."}
        confirmColor={dialog.type === "block" ? "error" : "primary"}
        confirmText={dialog.type === "block" ? "Khóa" : "Mở khóa"}
      />
    </Box>
  );
};

export default AdminUserManagement;
