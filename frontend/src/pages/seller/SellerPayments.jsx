import React, { useEffect, useState } from "react";
import { Box, Typography, Grid, Paper, Table, TableHead, TableRow, TableCell, TableBody, TableContainer, Chip } from "@mui/material";
import { TrendingUp, AccountBalanceWallet } from "@mui/icons-material";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { sellerApi } from "../../api/sellerApi";

const formatPrice = (p) => p?.toLocaleString("vi-VN", { style: "currency", currency: "VND" }) || "0 ₫";

const SellerPayments = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    sellerApi.getPayments().then((r) => setData(r.data)).catch(() => {
      setData({
        totalRevenue: 15600000, pendingPayout: 4200000,
        chartData: [
          { month: "T1", amount: 8200000 }, { month: "T2", amount: 12000000 },
          { month: "T3", amount: 9500000 }, { month: "T4", amount: 15600000 },
        ],
        transactions: [
          { id: 1, date: "2026-05-01", type: "ORDER_PAYMENT", amount: 350000, status: "COMPLETED", description: "Đơn #1023" },
          { id: 2, date: "2026-04-28", type: "WITHDRAWAL", amount: -2000000, status: "COMPLETED", description: "Rút tiền về ngân hàng" },
          { id: 3, date: "2026-04-25", type: "ORDER_PAYMENT", amount: 780000, status: "PENDING", description: "Đơn #1019" },
        ],
      });
    }).finally(() => setLoading(false));
  }, []);

  return (
    <Box>
      <Typography variant="h5" fontWeight={800} mb={3}>Quản lý thanh toán</Typography>

      <Grid container spacing={2.5} mb={4}>
        {[
          { title: "Tổng doanh thu", value: data?.totalRevenue, icon: <TrendingUp />, color: "#E53935" },
          { title: "Chờ thanh toán", value: data?.pendingPayout, icon: <AccountBalanceWallet />, color: "#FF7043" },
        ].map((card) => (
          <Grid item xs={6} md={3} key={card.title}>
            <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: "1px solid", borderColor: "divider", background: `linear-gradient(135deg, ${card.color}10, ${card.color}05)` }}>
              <Typography variant="caption" color="text.secondary" fontWeight={600}>{card.title}</Typography>
              <Typography variant="h5" fontWeight={800} color={card.color} mt={0.5}>{formatPrice(card.value)}</Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>

      {/* Revenue Chart */}
      <Paper elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3, p: 3, mb: 3 }}>
        <Typography variant="h6" fontWeight={700} mb={2}>Biểu đồ doanh thu</Typography>
        <ResponsiveContainer width="100%" height={240}>
          <AreaChart data={data?.chartData || []}>
            <defs>
              <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#E53935" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#E53935" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="month" tick={{ fontSize: 12 }} />
            <YAxis tickFormatter={(v) => (v / 1000000).toFixed(1) + "M"} tick={{ fontSize: 11 }} />
            <Tooltip formatter={(v) => formatPrice(v)} />
            <Area type="monotone" dataKey="amount" stroke="#E53935" strokeWidth={2} fill="url(#colorRevenue)" name="Doanh thu" />
          </AreaChart>
        </ResponsiveContainer>
      </Paper>

      {/* Transaction History */}
      <Paper elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3 }}>
        <Box sx={{ px: 3, py: 2, borderBottom: "1px solid", borderColor: "divider" }}>
          <Typography variant="h6" fontWeight={700}>Lịch sử giao dịch</Typography>
        </Box>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Ngày</TableCell>
                <TableCell>Mô tả</TableCell>
                <TableCell>Loại</TableCell>
                <TableCell align="right">Số tiền</TableCell>
                <TableCell align="center">Trạng thái</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {(data?.transactions || []).map((tx) => (
                <TableRow key={tx.id} hover>
                  <TableCell><Typography variant="body2">{new Date(tx.date).toLocaleDateString("vi-VN")}</Typography></TableCell>
                  <TableCell><Typography variant="body2">{tx.description}</Typography></TableCell>
                  <TableCell><Chip label={tx.type === "ORDER_PAYMENT" ? "Thu" : "Chi"} size="small" color={tx.type === "ORDER_PAYMENT" ? "success" : "error"} /></TableCell>
                  <TableCell align="right">
                    <Typography variant="body2" fontWeight={700} color={tx.amount > 0 ? "success.main" : "error.main"}>
                      {tx.amount > 0 ? "+" : ""}{formatPrice(Math.abs(tx.amount))}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Chip label={tx.status === "COMPLETED" ? "Hoàn thành" : "Đang xử lý"} size="small" color={tx.status === "COMPLETED" ? "success" : "warning"} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
};

export default SellerPayments;
