import React, { useState } from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import {
  Box, Drawer, AppBar, Toolbar, Typography, List, ListItem,
  ListItemButton, ListItemIcon, ListItemText, IconButton, Avatar,
  Divider, Menu, MenuItem, Tooltip, Badge, Collapse,
} from "@mui/material";
import {
  Dashboard, Inventory, ShoppingBag, AccountBalanceWallet, Person,
  Menu as MenuIcon, Logout, Store, Notifications, ExpandLess, ExpandMore, Add,
} from "@mui/icons-material";
import { logout } from "../features/auth/authSlice";

const DRAWER_WIDTH = 260;

const menuItems = [
  { text: "Dashboard", icon: <Dashboard />, path: "/seller/dashboard" },
  {
    text: "Sản phẩm", icon: <Inventory />, path: "/seller/products",
    children: [
      { text: "Danh sách sản phẩm", path: "/seller/products" },
      { text: "Thêm sản phẩm mới", path: "/seller/products/add" },
    ],
  },
  { text: "Đơn hàng", icon: <ShoppingBag />, path: "/seller/orders" },
  { text: "Thanh toán", icon: <AccountBalanceWallet />, path: "/seller/payments" },
  { text: "Hồ sơ Shop", icon: <Person />, path: "/seller/profile" },
];

const SellerLayout = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [openMenus, setOpenMenus] = useState({});

  const isActive = (path) =>
    location.pathname === path || location.pathname.startsWith(path + "/");

  const toggleSubMenu = (text) =>
    setOpenMenus((prev) => ({ ...prev, [text]: !prev[text] }));

  const handleLogout = () => {
    dispatch(logout());
    navigate("/");
  };

  const DrawerContent = () => (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column", bgcolor: "#1a1a2e" }}>
      {/* Logo */}
      <Box sx={{ p: 3, display: "flex", alignItems: "center", gap: 1.5 }}>
        <Box sx={{
          width: 40, height: 40, borderRadius: "12px",
          background: "linear-gradient(135deg, #E53935, #FF7043)",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <Store sx={{ color: "white", fontSize: 22 }} />
        </Box>
        <Box>
          <Typography variant="subtitle1" fontWeight={800} color="white">DailyZone</Typography>
          <Typography variant="caption" color="rgba(255,255,255,0.4)">Seller Portal</Typography>
        </Box>
      </Box>

      {/* Seller Info Box */}
      <Box sx={{ px: 2, pb: 2 }}>
        <Box sx={{
          p: 2, borderRadius: 2, bgcolor: "rgba(255,255,255,0.05)",
          display: "flex", alignItems: "center", gap: 1.5,
        }}>
          <Avatar sx={{ bgcolor: "primary.main", width: 38, height: 38, fontSize: 16 }}>
            {user?.fullName?.[0] || "S"}
          </Avatar>
          <Box sx={{ overflow: "hidden" }}>
            <Typography variant="body2" fontWeight={700} color="white" noWrap>
              {user?.fullName || "Seller"}
            </Typography>
            <Typography variant="caption" color="rgba(255,255,255,0.45)" noWrap>
              {user?.email}
            </Typography>
          </Box>
        </Box>
      </Box>

      <Divider sx={{ borderColor: "rgba(255,255,255,0.08)" }} />

      {/* Navigation */}
      <List sx={{ flex: 1, px: 1.5, py: 1, overflowY: "auto" }}>
        {menuItems.map((item) => (
          <Box key={item.text}>
            <ListItem disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                onClick={() => item.children ? toggleSubMenu(item.text) : navigate(item.path)}
                sx={{
                  borderRadius: 2,
                  bgcolor: isActive(item.path) && !item.children ? "rgba(229,57,53,0.2)" : "transparent",
                  color: isActive(item.path) ? "#FF6F60" : "rgba(255,255,255,0.65)",
                  "&:hover": { bgcolor: "rgba(255,255,255,0.07)", color: "white" },
                  py: 1.2,
                }}
              >
                <ListItemIcon sx={{ color: "inherit", minWidth: 40 }}>{item.icon}</ListItemIcon>
                <ListItemText
                  primary={item.text}
                  primaryTypographyProps={{ fontWeight: isActive(item.path) ? 700 : 500, fontSize: 14 }}
                />
                {item.children && (openMenus[item.text] ? <ExpandLess sx={{ fontSize: 18 }} /> : <ExpandMore sx={{ fontSize: 18 }} />)}
              </ListItemButton>
            </ListItem>
            {item.children && (
              <Collapse in={openMenus[item.text]} timeout="auto" unmountOnExit>
                <List disablePadding sx={{ pl: 2, mb: 0.5 }}>
                  {item.children.map((child) => (
                    <ListItem key={child.path} disablePadding>
                      <ListItemButton
                        onClick={() => navigate(child.path)}
                        sx={{
                          borderRadius: 2, mb: 0.3,
                          bgcolor: location.pathname === child.path ? "rgba(229,57,53,0.15)" : "transparent",
                          color: location.pathname === child.path ? "#FF6F60" : "rgba(255,255,255,0.5)",
                          "&:hover": { bgcolor: "rgba(255,255,255,0.05)", color: "white" },
                          py: 0.9,
                        }}
                      >
                        <ListItemText
                          primary={child.text}
                          primaryTypographyProps={{ fontSize: 13 }}
                        />
                      </ListItemButton>
                    </ListItem>
                  ))}
                </List>
              </Collapse>
            )}
          </Box>
        ))}
      </List>

      <Divider sx={{ borderColor: "rgba(255,255,255,0.08)" }} />

      {/* Bottom */}
      <Box sx={{ p: 1.5 }}>
        <ListItemButton
          onClick={handleLogout}
          sx={{
            borderRadius: 2, color: "rgba(255,255,255,0.5)",
            "&:hover": { bgcolor: "rgba(229,57,53,0.1)", color: "#FF6F60" },
          }}
        >
          <ListItemIcon sx={{ color: "inherit", minWidth: 40 }}><Logout /></ListItemIcon>
          <ListItemText primary="Đăng xuất" primaryTypographyProps={{ fontSize: 14 }} />
        </ListItemButton>
        <Box sx={{ px: 1.5, pb: 1 }}>
          <Link to="/" style={{ color: "rgba(255,255,255,0.3)", fontSize: 12, textDecoration: "none" }}>
            ← Về trang khách hàng
          </Link>
        </Box>
      </Box>
    </Box>
  );

  const currentTitle = menuItems.find((m) => isActive(m.path))?.text || "Seller";

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "#F5F5F5" }}>
      {/* Permanent Drawer - Desktop */}
      <Drawer
        variant="permanent"
        sx={{
          width: DRAWER_WIDTH,
          flexShrink: 0,
          display: { xs: "none", md: "block" },
          "& .MuiDrawer-paper": { width: DRAWER_WIDTH, boxSizing: "border-box", border: "none" },
        }}
      >
        <DrawerContent />
      </Drawer>

      {/* Temporary Drawer - Mobile */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        sx={{
          display: { xs: "block", md: "none" },
          "& .MuiDrawer-paper": { width: DRAWER_WIDTH },
        }}
      >
        <DrawerContent />
      </Drawer>

      {/* Main Content */}
      <Box sx={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        {/* Top AppBar */}
        <AppBar
          position="sticky"
          elevation={0}
          sx={{ bgcolor: "white", color: "text.primary", borderBottom: "1px solid", borderColor: "divider" }}
        >
          <Toolbar sx={{ gap: 1 }}>
            <IconButton
              sx={{ display: { md: "none" }, mr: 0.5 }}
              onClick={() => setMobileOpen(true)}
            >
              <MenuIcon />
            </IconButton>
            <Typography variant="h6" fontWeight={700} sx={{ flex: 1 }}>
              {currentTitle}
            </Typography>
            <Tooltip title="Thông báo">
              <IconButton>
                <Badge badgeContent={3} color="primary">
                  <Notifications />
                </Badge>
              </IconButton>
            </Tooltip>
            <IconButton onClick={(e) => setAnchorEl(e.currentTarget)} sx={{ ml: 0.5 }}>
              <Avatar sx={{ bgcolor: "primary.main", width: 34, height: 34, fontSize: 14 }}>
                {user?.fullName?.[0] || "S"}
              </Avatar>
            </IconButton>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={() => setAnchorEl(null)}
              PaperProps={{ sx: { borderRadius: 2, mt: 1, minWidth: 170 } }}
            >
              <MenuItem onClick={() => { navigate("/seller/profile"); setAnchorEl(null); }}>
                <Person fontSize="small" sx={{ mr: 1 }} /> Hồ sơ
              </MenuItem>
              <Divider />
              <MenuItem onClick={handleLogout} sx={{ color: "error.main" }}>
                <Logout fontSize="small" sx={{ mr: 1 }} /> Đăng xuất
              </MenuItem>
            </Menu>
          </Toolbar>
        </AppBar>

        {/* Page Content */}
        <Box component="main" sx={{ flex: 1, p: { xs: 2, md: 3 }, overflow: "auto" }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};

export default SellerLayout;
