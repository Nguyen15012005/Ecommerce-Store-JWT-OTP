import React, { useEffect, useState } from "react";
import {
  Box, Typography, Paper, Tabs, Tab, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Button, Chip, IconButton, Pagination,
} from "@mui/material";
import { CheckCircle, Cancel } from "@mui/icons-material";
import { sellerOrderApi } from "../../api/orderApi";
import OrderStatusBadge from "../../components/common/OrderStatusBadge";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import { TableSkeleton } from "../../components/common/LoadingSkeleton";
import EmptyState from "../../components/common/EmptyState";
import { toast } from "react-toastify";

const formatPrice = (p) => p?.toLocaleString("vi-VN", { style: "currency", currency: "VND" }) || "0 ₫";
const statusTabs = [null, "PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"];
const tabLabels = ["Tất cả", "Chờ xác nhận", "Đã xác nhận", "Đang giao", "Hoàn thành", "Đã hủy"];

const SellerOrderList = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [actionDialog, setActionDialog] = useState({ open: false, id: null, type: "" });
  const [processing, setProcessing] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await sellerOrderApi.getSellerOrders({ status: statusTabs[tab], page: page - 1, size: 10 });
      const data = res.data;
      setOrders(data.content || data || []);
      setTotalPages(data.totalPages || 1);
    } catch { toast.error("Tải đơn hàng thất bại"); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [tab, page]);

  const handleAction = async () => {
    setProcessing(true);
    try {
      if (actionDialog.type === "confirm") await sellerOrderApi.confirmOrder(actionDialog.id);
      else if (actionDialog.type === "ship") await sellerOrderApi.shipOrder(actionDialog.id);
      else await sellerOrderApi.cancelOrderSeller(actionDialog.id);
      toast.success("Cập nhật đơn hàng thành công!");
      setActionDialog({ open: false, id: null, type: "" });
      load();
    } catch { toast.error("Thao tác thất bại"); }
    finally { setProcessing(false); }
  };

  return (
    <Box>
      <Typography variant="h5" fontWeight={800} mb={3}>Quản lý đơn hàng</Typography>

      <Tabs value={tab} onChange={(_, v) => { setTab(v); setPage(1); }} variant="scrollable" sx={{ mb: 2, borderBottom: 1, borderColor: "divider" }}>
        {tabLabels.map((l) => <Tab key={l} label={l} />)}
      </Tabs>

      <Paper elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3 }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Mã đơn</TableCell>
                <TableCell>Khách hàng</TableCell>
                <TableCell>Sản phẩm</TableCell>
                <TableCell align="right">Tổng tiền</TableCell>
                <TableCell align="center">Trạng thái</TableCell>
                <TableCell align="center">Thao tác</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={6}><TableSkeleton rows={5} cols={6} /></TableCell></TableRow>
              ) : orders.length === 0 ? (
                <TableRow><TableCell colSpan={6}><EmptyState type="order" title="Không có đơn hàng nào" /></TableCell></TableRow>
              ) : orders.map((order) => (
                <TableRow key={order.id} hover>
                  <TableCell><Typography variant="body2" fontWeight={700}>#{order.id}</Typography>
                    <Typography variant="caption" color="text.secondary">{new Date(order.orderDate || order.createdAt).toLocaleDateString("vi-VN")}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600}>{order.user?.fullName || "N/A"}</Typography>
                    <Typography variant="caption" color="text.secondary">{order.shippingAddress?.phone}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{order.orderItems?.length} sản phẩm</Typography>
                    <Typography variant="caption" color="text.secondary" noWrap sx={{ maxWidth: 180, display: "block" }}>
                      {order.orderItems?.[0]?.product?.title}
                    </Typography>
                  </TableCell>
                  <TableCell align="right"><Typography variant="body2" fontWeight={700} color="primary.main">{formatPrice(order.totalSellingPrice)}</Typography></TableCell>
                  <TableCell align="center"><OrderStatusBadge status={order.orderStatus} /></TableCell>
                  <TableCell align="center">
                    <Box sx={{ display: "flex", gap: 0.5, justifyContent: "center" }}>
                      {order.orderStatus === "PENDING" && (
                        <Button size="small" variant="outlined" color="success" startIcon={<CheckCircle />}
                          onClick={() => setActionDialog({ open: true, id: order.id, type: "confirm" })}>Xác nhận</Button>
                      )}
                      {order.orderStatus === "CONFIRMED" && (
                        <Button size="small" variant="contained" color="primary"
                          onClick={() => setActionDialog({ open: true, id: order.id, type: "ship" })}>Giao hàng</Button>
                      )}
                      {["PENDING", "CONFIRMED"].includes(order.orderStatus) && (
                        <IconButton size="small" color="error" onClick={() => setActionDialog({ open: true, id: order.id, type: "cancel" })}><Cancel fontSize="small" /></IconButton>
                      )}
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        {totalPages > 1 && (
          <Box sx={{ p: 2, display: "flex", justifyContent: "center" }}>
            <Pagination count={totalPages} page={page} onChange={(_, p) => setPage(p)} color="primary" />
          </Box>
        )}
      </Paper>

      <ConfirmDialog
        open={actionDialog.open} onClose={() => setActionDialog({ open: false, id: null, type: "" })}
        onConfirm={handleAction} loading={processing}
        title={actionDialog.type === "confirm" ? "Xác nhận đơn hàng" : actionDialog.type === "ship" ? "Bắt đầu giao hàng" : "Hủy đơn hàng"}
        message={actionDialog.type === "cancel" ? "Bạn có chắc muốn hủy đơn hàng này?" : "Xác nhận thực hiện hành động này?"}
        confirmColor={actionDialog.type === "cancel" ? "error" : "primary"}
      />
    </Box>
  );
};

export default SellerOrderList;
