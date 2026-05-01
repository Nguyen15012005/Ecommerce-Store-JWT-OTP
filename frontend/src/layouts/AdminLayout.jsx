import React, { useState } from "react";
import { Outlet, useLocation, useNavigate, Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import {
  Box, Drawer, AppBar, Toolbar, Typography, List, ListItem,
  ListItemButton, ListItemIcon, ListItemText, IconButton, Avatar,
  Divider, Menu, MenuItem, Tooltip, Badge,
} from "@mui/material";
import {
  Dashboard, People, LocalOffer, Home, FlashOn,
  Category, PersonOff, Menu as MenuIcon, Logout,
  Notifications, AdminPanelSettings, Person, Store,
} from "@mui/icons-material";
import { logout } from "../features/auth/authSlice";

const DRAWER_WIDTH = 260;

const menuItems = [
  { text: "Dashboard", icon: <Dashboard />, path: "/admin/dashboard" },
  { text: "Người bán", icon: <Store />, path: "/admin/sellers" },
  { text: "Người dùng", icon: <People />, path: "/admin/users" },
  { text: "Danh mục", icon: <Category />, path: "/admin/categories" },
  { text: "Mã giảm giá", icon: <LocalOffer />, path: "/admin/coupons" },
  { text: "Trang chủ", icon: <Home />, path: "/admin/homepage" },
  { text: "Deal khuyến mãi", icon: <FlashOn />, path: "/admin/deals" },
];

const AdminLayout = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);

  const isActive = (path) => location.pathname.startsWith(path);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/");
  };

  const DrawerContent = () => (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column", bgcolor: "#0d0d1a" }}>
      <Box sx={{ p: 3, display: "flex", alignItems: "center", gap: 1.5 }}>
        <AdminPanelSettings sx={{ color: "#E53935", fontSize: 32 }} />
        <Box>
          <Typography variant="subtitle1" fontWeight={800} color="white">DailyZone</Typography>
          <Typography variant="caption" color="rgba(255,255,255,0.4)">Admin Panel</Typography>
        </Box>
      </Box>

      <Box sx={{ px: 2, pb: 2 }}>
        <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: "rgba(229,57,53,0.1)", display: "flex", alignItems: "center", gap: 1.5 }}>
          <Avatar sx={{ bgcolor: "#E53935", width: 36, height: 36, fontSize: 14 }}>
            {user?.fullName?.[0] || "A"}
          </Avatar>
          <Box sx={{ overflow: "hidden" }}>
            <Typography variant="body2" fontWeight={700} color="white" noWrap>{user?.fullName || "Admin"}</Typography>
            <Typography variant="caption" color="rgba(255,255,255,0.4)" noWrap>Administrator</Typography>
          </Box>
        </Box>
      </Box>

      <Divider sx={{ borderColor: "rgba(255,255,255,0.08)" }} />

      <List sx={{ flex: 1, px: 1.5, py: 1 }}>
        {menuItems.map((item) => (
          <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
            <ListItemButton
              onClick={() => navigate(item.path)}
              sx={{
                borderRadius: 2,
                bgcolor: isActive(item.path) ? "rgba(229,57,53,0.15)" : "transparent",
                color: isActive(item.path) ? "#FF6F60" : "rgba(255,255,255,0.6)",
                borderLeft: isActive(item.path) ? "3px solid #E53935" : "3px solid transparent",
                "&:hover": { bgcolor: "rgba(255,255,255,0.05)", color: "white" },
                py: 1.2,
              }}
            >
              <ListItemIcon sx={{ color: "inherit", minWidth: 40 }}>{item.icon}</ListItemIcon>
              <ListItemText primary={item.text} primaryTypographyProps={{ fontWeight: isActive(item.path) ? 700 : 500, fontSize: 14 }} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>

      <Divider sx={{ borderColor: "rgba(255,255,255,0.08)" }} />
      <Box sx={{ p: 1.5 }}>
        <ListItemButton onClick={handleLogout}
          sx={{ borderRadius: 2, color: "rgba(255,255,255,0.5)", "&:hover": { bgcolor: "rgba(229,57,53,0.1)", color: "#FF6F60" } }}>
          <ListItemIcon sx={{ color: "inherit", minWidth: 40 }}><Logout /></ListItemIcon>
          <ListItemText primary="Đăng xuất" primaryTypographyProps={{ fontSize: 14 }} />
        </ListItemButton>
        <Box sx={{ px: 1.5, mt: 1 }}>
          <Link to="/" style={{ color: "rgba(255,255,255,0.3)", fontSize: 12, textDecoration: "none" }}>
            ← Trang khách hàng
          </Link>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "#F5F5F5" }}>
      <Drawer variant="permanent" sx={{
        width: DRAWER_WIDTH, flexShrink: 0, display: { xs: "none", md: "block" },
        "& .MuiDrawer-paper": { width: DRAWER_WIDTH, border: "none" },
      }}>
        <DrawerContent />
      </Drawer>

      <Drawer variant="temporary" open={mobileOpen} onClose={() => setMobileOpen(false)}
        sx={{ display: { xs: "block", md: "none" }, "& .MuiDrawer-paper": { width: DRAWER_WIDTH } }}>
        <DrawerContent />
      </Drawer>

      <Box sx={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        <AppBar position="sticky" elevation={0} sx={{ bgcolor: "white", color: "text.primary", borderBottom: "1px solid", borderColor: "divider" }}>
          <Toolbar>
            <IconButton sx={{ display: { md: "none" }, mr: 1 }} onClick={() => setMobileOpen(true)}>
              <MenuIcon />
            </IconButton>
            <Typography variant="h6" fontWeight={700} sx={{ flex: 1 }}>
              {menuItems.find((m) => isActive(m.path))?.text || "Admin"}
            </Typography>
            <Tooltip title="Thông báo">
              <IconButton><Badge badgeContent={5} color="primary"><Notifications /></Badge></IconButton>
            </Tooltip>
            <IconButton onClick={(e) => setAnchorEl(e.currentTarget)} sx={{ ml: 1 }}>
              <Avatar sx={{ bgcolor: "primary.main", width: 36, height: 36, fontSize: 15 }}>
                {user?.fullName?.[0] || "A"}
              </Avatar>
            </IconButton>
            <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}
              PaperProps={{ sx: { borderRadius: 2, mt: 1, minWidth: 160 } }}>
              <MenuItem onClick={handleLogout} sx={{ color: "error.main" }}>
                <Logout fontSize="small" sx={{ mr: 1 }} /> Đăng xuất
              </MenuItem>
            </Menu>
          </Toolbar>
        </AppBar>

        <Box component="main" sx={{ flex: 1, p: { xs: 2, md: 3 }, overflow: "auto" }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};

export default AdminLayout;
