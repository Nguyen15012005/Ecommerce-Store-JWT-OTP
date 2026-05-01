import React, { useEffect, useState } from "react";
import { Box, Grid, Typography, Paper } from "@mui/material";
import { People, Store, ShoppingBag, TrendingUp, ArrowUpward } from "@mui/icons-material";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";
import { adminApi } from "../../api/adminApi";

const COLORS = ["#E53935", "#FF7043", "#2196F3", "#4CAF50", "#FF9800"];

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [revenueData, setRevenueData] = useState([]);
  const [orderPieData, setOrderPieData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [dashRes, revenueRes] = await Promise.all([adminApi.getDashboard(), adminApi.getRevenueChart({ period: "year" })]);
        setStats(dashRes.data);
        setRevenueData(revenueRes.data?.chart || []);
        setOrderPieData(revenueRes.data?.orderStatus || []);
      } catch {
        setStats({ users: 12480, sellers: 342, orders: 8926, revenue: 284000000 });
        setRevenueData([
          { month: "T1", revenue: 18000000 }, { month: "T2", revenue: 22000000 }, { month: "T3", revenue: 19000000 },
          { month: "T4", revenue: 28000000 }, { month: "T5", revenue: 24000000 }, { month: "T6", revenue: 32000000 },
          { month: "T7", revenue: 29000000 }, { month: "T8", revenue: 35000000 }, { month: "T9", revenue: 31000000 },
          { month: "T10", revenue: 27000000 }, { month: "T11", revenue: 38000000 }, { month: "T12", revenue: 45000000 },
        ]);
        setOrderPieData([
          { name: "Đã giao", value: 4200 }, { name: "Đang giao", value: 1800 },
          { name: "Chờ xác nhận", value: 960 }, { name: "Đã hủy", value: 620 }, { name: "Hoàn tiền", value: 180 },
        ]);
      }
      setLoading(false);
    };
    load();
  }, []);

  const statCards = [
    { title: "Người dùng", value: stats?.users?.toLocaleString(), icon: <People />, color: "#E53935", change: "+8.2%" },
    { title: "Người bán", value: stats?.sellers?.toLocaleString(), icon: <Store />, color: "#FF7043", change: "+3.1%" },
    { title: "Tổng đơn hàng", value: stats?.orders?.toLocaleString(), icon: <ShoppingBag />, color: "#2196F3", change: "+12.5%" },
    { title: "Doanh thu", value: stats ? (stats.revenue / 1000000).toFixed(0) + "M" : "-", icon: <TrendingUp />, color: "#4CAF50", change: "+18.3%" },
  ];

  return (
    <Box>
      <Typography variant="h5" fontWeight={800} mb={3}>Tổng quan hệ thống</Typography>

      <Grid container spacing={2.5} mb={4}>
        {statCards.map((card) => (
          <Grid item xs={6} md={3} key={card.title}>
            <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: "1px solid", borderColor: "divider", background: `linear-gradient(135deg, ${card.color}10, ${card.color}05)` }}>
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Box>
                  <Typography variant="caption" color="text.secondary" fontWeight={600}>{card.title}</Typography>
                  <Typography variant="h5" fontWeight={800} color={card.color} mt={0.5}>{card.value || "..."}</Typography>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.3, mt: 0.5 }}>
                    <ArrowUpward sx={{ fontSize: 13, color: "success.main" }} />
                    <Typography variant="caption" color="success.main" fontWeight={600}>{card.change} tháng này</Typography>
                  </Box>
                </Box>
                <Box sx={{ p: 1.2, borderRadius: 2, bgcolor: `${card.color}20`, color: card.color, alignSelf: "flex-start" }}>{card.icon}</Box>
              </Box>
            </Paper>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        {/* Area Chart */}
        <Grid item xs={12} md={8}>
          <Paper elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3, p: 3 }}>
            <Typography variant="h6" fontWeight={700} mb={2}>Doanh thu 12 tháng</Typography>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="adminRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#E53935" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#E53935" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tickFormatter={(v) => (v / 1000000).toFixed(0) + "M"} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => v.toLocaleString("vi") + "đ"} />
                <Area type="monotone" dataKey="revenue" stroke="#E53935" strokeWidth={2} fill="url(#adminRev)" name="Doanh thu" />
              </AreaChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Pie Chart */}
        <Grid item xs={12} md={4}>
          <Paper elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3, p: 3 }}>
            <Typography variant="h6" fontWeight={700} mb={2}>Phân bổ đơn hàng</Typography>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={orderPieData} cx="50%" cy="45%" outerRadius={90} dataKey="value" label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`} labelLine={false}>
                  {orderPieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AdminDashboard;
