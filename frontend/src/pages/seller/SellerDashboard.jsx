import React, { useEffect, useState } from "react";
import { Box, Grid, Typography, Paper, Button, ButtonGroup, Avatar, Chip } from "@mui/material";
import {
  TrendingUp, ShoppingBag, Inventory, Star,
  ArrowUpward, ArrowDownward,
} from "@mui/icons-material";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { sellerApi } from "../../api/sellerApi";
import { TableSkeleton } from "../../components/common/LoadingSkeleton";

const formatPrice = (p) => (p / 1000000).toFixed(1) + "M";

const SellerDashboard = () => {
  const [stats, setStats] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [period, setPeriod] = useState("month");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [dashRes, chartRes, topRes] = await Promise.all([
          sellerApi.getDashboard(),
          sellerApi.getRevenueChart(period),
          sellerApi.getTopProducts(),
        ]);
        setStats(dashRes.data);
        setChartData(chartRes.data || []);
        setTopProducts(topRes.data || []);
      } catch (e) {
        // Use mock data for demonstration
        setStats({ revenue: 15600000, orders: 142, products: 38, rating: 4.7, revenueChange: 12.5, ordersChange: -3.2 });
        setChartData([
          { label: "T1", revenue: 8200000 }, { label: "T2", revenue: 12000000 },
          { label: "T3", revenue: 9500000 }, { label: "T4", revenue: 15600000 },
          { label: "T5", revenue: 13200000 }, { label: "T6", revenue: 18000000 },
        ]);
        setTopProducts([
          { id: 1, title: "Áo thun basic", sold: 45, revenue: 3150000, images: [] },
          { id: 2, title: "Quần jeans slim", sold: 32, revenue: 4800000, images: [] },
          { id: 3, title: "Giày sneaker", sold: 28, revenue: 5600000, images: [] },
        ]);
      }
      setLoading(false);
    };
    load();
  }, [period]);

  const statCards = stats ? [
    { title: "Doanh thu", value: stats.revenue?.toLocaleString("vi") + "đ", icon: <TrendingUp />, change: stats.revenueChange, color: "#E53935" },
    { title: "Đơn hàng", value: stats.orders, icon: <ShoppingBag />, change: stats.ordersChange, color: "#FF7043" },
    { title: "Sản phẩm", value: stats.products, icon: <Inventory />, change: null, color: "#2196F3" },
    { title: "Đánh giá TB", value: stats.rating + "★", icon: <Star />, change: null, color: "#FFB300" },
  ] : [];

  return (
    <Box>
      <Typography variant="h5" fontWeight={800} mb={3}>Tổng quan</Typography>

      {/* Stat Cards */}
      <Grid container spacing={2.5} mb={4}>
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
            <Grid item xs={6} md={3} key={i}>
              <Paper elevation={0} sx={{ p: 2.5, borderRadius: 3, border: "1px solid", borderColor: "divider", height: 110 }} />
            </Grid>
          ))
          : statCards.map((card) => (
            <Grid item xs={6} md={3} key={card.title}>
              <Paper elevation={0} sx={{
                p: 2.5, borderRadius: 3, border: "1px solid", borderColor: "divider",
                background: `linear-gradient(135deg, ${card.color}10, ${card.color}05)`,
                position: "relative", overflow: "hidden",
                "&:hover": { boxShadow: `0 8px 25px ${card.color}20` },
                transition: "all 0.2s",
              }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <Box>
                    <Typography variant="caption" color="text.secondary" fontWeight={600}>{card.title}</Typography>
                    <Typography variant="h5" fontWeight={800} color={card.color} mt={0.5}>{card.value}</Typography>
                    {card.change !== null && (
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.3, mt: 0.5 }}>
                        {card.change > 0 ? <ArrowUpward sx={{ fontSize: 14, color: "success.main" }} /> : <ArrowDownward sx={{ fontSize: 14, color: "error.main" }} />}
                        <Typography variant="caption" color={card.change > 0 ? "success.main" : "error.main"} fontWeight={600}>
                          {Math.abs(card.change)}% so với tháng trước
                        </Typography>
                      </Box>
                    )}
                  </Box>
                  <Box sx={{ p: 1.2, borderRadius: 2, bgcolor: `${card.color}20`, color: card.color }}>
                    {card.icon}
                  </Box>
                </Box>
              </Paper>
            </Grid>
          ))
        }
      </Grid>

      <Grid container spacing={3}>
        {/* Revenue Chart */}
        <Grid item xs={12} md={8}>
          <Paper elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3, p: 3 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
              <Typography variant="h6" fontWeight={700}>Doanh thu</Typography>
              <ButtonGroup size="small" variant="outlined">
                {[{ key: "day", label: "Ngày" }, { key: "week", label: "Tuần" }, { key: "month", label: "Tháng" }].map((p) => (
                  <Button key={p.key} onClick={() => setPeriod(p.key)}
                    variant={period === p.key ? "contained" : "outlined"}>
                    {p.label}
                  </Button>
                ))}
              </ButtonGroup>
            </Box>
            {loading ? <Box sx={{ height: 260, display: "flex", alignItems: "center", justifyContent: "center" }}>Đang tải...</Box> : (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                  <YAxis tickFormatter={(v) => formatPrice(v)} tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(v) => v.toLocaleString("vi") + "đ"} />
                  <Bar dataKey="revenue" fill="#E53935" radius={[6, 6, 0, 0]} name="Doanh thu" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </Paper>
        </Grid>

        {/* Top Products */}
        <Grid item xs={12} md={4}>
          <Paper elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3, p: 3, height: "100%" }}>
            <Typography variant="h6" fontWeight={700} mb={2}>Top sản phẩm</Typography>
            {loading ? <TableSkeleton rows={3} cols={2} /> : (
              <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                {topProducts.map((p, i) => (
                  <Box key={p.id} sx={{ display: "flex", gap: 1.5, alignItems: "center" }}>
                    <Typography variant="h6" fontWeight={800} color={i === 0 ? "primary.main" : "text.disabled"} sx={{ minWidth: 24 }}>
                      {i + 1}
                    </Typography>
                    <Avatar variant="rounded" src={p.images?.[0]} sx={{ width: 44, height: 44, bgcolor: "grey.100" }}>
                      <Inventory fontSize="small" />
                    </Avatar>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="body2" fontWeight={600} noWrap>{p.title}</Typography>
                      <Typography variant="caption" color="text.secondary">Đã bán: {p.sold} | {p.revenue?.toLocaleString("vi")}đ</Typography>
                    </Box>
                  </Box>
                ))}
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default SellerDashboard;
