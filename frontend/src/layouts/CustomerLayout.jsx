import React, { useState, useEffect } from "react";
import { Outlet, useNavigate, Link, useLocation } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import {
  AppBar, Toolbar, IconButton, Badge, Menu, MenuItem, Avatar,
  InputBase, Box, Drawer, List, ListItem, ListItemText, ListItemButton,
  Typography, Divider, Button, Tooltip, useScrollTrigger, Slide,
} from "@mui/material";
import {
  ShoppingCart, Search, AccountCircle, Favorite, Menu as MenuIcon,
  Close, Person, Receipt, Logout, Store, AdminPanelSettings,
  KeyboardArrowDown, LocalShipping,
} from "@mui/icons-material";
import { logout } from "../features/auth/authSlice";
import { fetchCartThunk, selectCartItemCount } from "../features/cart/cartSlice";
import Footer from "../components/customer/Footer";
import Chatbot from "../components/customer/Chatbot";

const HideOnScroll = ({ children }) => {
  const trigger = useScrollTrigger();
  return <Slide appear={false} direction="down" in={!trigger}>{children}</Slide>;
};

const CustomerLayout = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const cartCount = useSelector(selectCartItemCount);

  const [searchQuery, setSearchQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchCartThunk());
    }
  }, [isAuthenticated, dispatch]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    setAnchorEl(null);
    navigate("/");
  };

  const navLinks = [
    { label: "Trang chủ", path: "/" },
    { label: "Sản phẩm", path: "/products" },
  ];

  const isActive = (path) => path === "/" ? location.pathname === "/" : location.pathname.startsWith(path);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <HideOnScroll>
        <AppBar position="fixed" sx={{ bgcolor: "white", color: "text.primary", zIndex: 1200 }}>
          <Toolbar sx={{ gap: 1, py: 0.5 }}>
            {/* Mobile menu */}
            <IconButton sx={{ display: { sm: "none" } }} onClick={() => setMobileOpen(true)}>
              <MenuIcon />
            </IconButton>

            {/* Logo */}
            <Box component={Link} to="/" sx={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 1, mr: 2 }}>
              <Box sx={{
                width: 36, height: 36, borderRadius: "10px",
                background: "linear-gradient(135deg, #E53935, #FF7043)",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <Store sx={{ color: "white", fontSize: 20 }} />
              </Box>
              <Typography variant="h6" fontWeight={800} color="primary" sx={{ display: { xs: "none", sm: "block" } }}>
                DailyZone
              </Typography>
            </Box>

            {/* Desktop Nav Links */}
            <Box sx={{ display: { xs: "none", sm: "flex" }, gap: 0.5 }}>
              {navLinks.map((link) => (
                <Button
                  key={link.path}
                  component={Link}
                  to={link.path}
                  sx={{
                    color: isActive(link.path) ? "primary.main" : "text.secondary",
                    fontWeight: isActive(link.path) ? 700 : 500,
                    borderBottom: isActive(link.path) ? "2px solid" : "2px solid transparent",
                    borderRadius: 0,
                    pb: 0.5,
                    "&:hover": { color: "primary.main", bgcolor: "transparent" },
                  }}
                >
                  {link.label}
                </Button>
              ))}
            </Box>

            {/* Search Bar */}
            <Box
              component="form"
              onSubmit={handleSearch}
              sx={{
                flex: 1, mx: 2, display: "flex", alignItems: "center",
                bgcolor: "#F5F5F5", borderRadius: "50px", px: 2, py: 0.5,
                border: "1px solid transparent",
                "&:focus-within": { border: "1px solid", borderColor: "primary.main", bgcolor: "white" },
                transition: "all 0.2s",
              }}
            >
              <Search sx={{ color: "text.secondary", mr: 1, fontSize: 20 }} />
              <InputBase
                placeholder="Tìm kiếm sản phẩm..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                sx={{ flex: 1, fontSize: 14 }}
              />
            </Box>

            {/* Action Icons */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
              {isAuthenticated && (
                <>
                  <Tooltip title="Yêu thích">
                    <IconButton component={Link} to="/wishlist" color={isActive("/wishlist") ? "primary" : "default"}>
                      <Favorite />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Giỏ hàng">
                    <IconButton component={Link} to="/cart" color={isActive("/cart") ? "primary" : "default"}>
                      <Badge badgeContent={cartCount} color="primary" max={99}>
                        <ShoppingCart />
                      </Badge>
                    </IconButton>
                  </Tooltip>
                </>
              )}

              {isAuthenticated ? (
                <>
                  <Button
                    onClick={(e) => setAnchorEl(e.currentTarget)}
                    endIcon={<KeyboardArrowDown />}
                    sx={{ ml: 0.5, textTransform: "none", color: "text.primary" }}
                    startIcon={
                      <Avatar
                        src={user?.avatar}
                        sx={{ width: 32, height: 32, bgcolor: "primary.main", fontSize: 14 }}
                      >
                        {user?.fullName?.[0] || user?.email?.[0]}
                      </Avatar>
                    }
                  >
                    <Typography variant="body2" fontWeight={600} sx={{ display: { xs: "none", md: "block" } }}>
                      {user?.fullName || "Tài khoản"}
                    </Typography>
                  </Button>
                  <Menu
                    anchorEl={anchorEl}
                    open={Boolean(anchorEl)}
                    onClose={() => setAnchorEl(null)}
                    PaperProps={{ sx: { borderRadius: 2, mt: 1, minWidth: 200, boxShadow: "0 8px 30px rgba(0,0,0,0.12)" } }}
                  >
                    <Box sx={{ px: 2, py: 1.5 }}>
                      <Typography variant="subtitle2" fontWeight={700}>{user?.fullName}</Typography>
                      <Typography variant="caption" color="text.secondary">{user?.email}</Typography>
                    </Box>
                    <Divider />
                    <MenuItem onClick={() => { navigate("/profile"); setAnchorEl(null); }}>
                      <Person fontSize="small" sx={{ mr: 1.5, color: "primary.main" }} /> Tài khoản của tôi
                    </MenuItem>
                    <MenuItem onClick={() => { navigate("/orders"); setAnchorEl(null); }}>
                      <Receipt fontSize="small" sx={{ mr: 1.5, color: "secondary.main" }} /> Đơn hàng
                    </MenuItem>
                    {(user?.role === "SELLER" || user?.role === "ROLE_SELLER") && (
                      <MenuItem onClick={() => { navigate("/seller/dashboard"); setAnchorEl(null); }}>
                        <Store fontSize="small" sx={{ mr: 1.5, color: "success.main" }} /> Kênh người bán
                      </MenuItem>
                    )}
                    {(user?.role === "ADMIN" || user?.role === "ROLE_ADMIN") && (
                      <MenuItem onClick={() => { navigate("/admin/dashboard"); setAnchorEl(null); }}>
                        <AdminPanelSettings fontSize="small" sx={{ mr: 1.5, color: "warning.main" }} /> Quản trị
                      </MenuItem>
                    )}
                    <Divider />
                    <MenuItem onClick={handleLogout} sx={{ color: "error.main" }}>
                      <Logout fontSize="small" sx={{ mr: 1.5 }} /> Đăng xuất
                    </MenuItem>
                  </Menu>
                </>
              ) : (
                <Box sx={{ display: "flex", gap: 1 }}>
                  <Button variant="outlined" color="primary" component={Link} to="/login" size="small">
                    Đăng nhập
                  </Button>
                  <Button variant="contained" color="primary" component={Link} to="/register" size="small"
                    sx={{ display: { xs: "none", sm: "flex" } }}>
                    Đăng ký
                  </Button>
                </Box>
              )}
            </Box>
          </Toolbar>

          {/* Announcement bar */}
          <Box sx={{ bgcolor: "primary.main", py: 0.5, textAlign: "center" }}>
            <Typography variant="caption" color="white" sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 0.5 }}>
              <LocalShipping fontSize="small" /> Miễn phí vận chuyển đơn hàng từ 500.000đ
            </Typography>
          </Box>
        </AppBar>
      </HideOnScroll>

      {/* Mobile Drawer */}
      <Drawer anchor="left" open={mobileOpen} onClose={() => setMobileOpen(false)}>
        <Box sx={{ width: 280, pt: 2 }}>
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", px: 2, pb: 2 }}>
            <Typography variant="h6" fontWeight={800} color="primary">DailyZone</Typography>
            <IconButton onClick={() => setMobileOpen(false)}><Close /></IconButton>
          </Box>
          <Divider />
          <List>
            {navLinks.map((link) => (
              <ListItem key={link.path} disablePadding>
                <ListItemButton component={Link} to={link.path} onClick={() => setMobileOpen(false)}>
                  <ListItemText primary={link.label} primaryTypographyProps={{ fontWeight: isActive(link.path) ? 700 : 400 }} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
          {!isAuthenticated && (
            <Box sx={{ p: 2, display: "flex", flexDirection: "column", gap: 1 }}>
              <Button variant="contained" color="primary" fullWidth component={Link} to="/login" onClick={() => setMobileOpen(false)}>
                Đăng nhập
              </Button>
              <Button variant="outlined" color="primary" fullWidth component={Link} to="/register" onClick={() => setMobileOpen(false)}>
                Đăng ký
              </Button>
            </Box>
          )}
        </Box>
      </Drawer>

      {/* Page Content */}
      <Box component="main" sx={{ flexGrow: 1, mt: "80px" }}>
        <Outlet />
      </Box>

      <Footer />
      {isAuthenticated && <Chatbot />}
    </Box>
  );
};

export default CustomerLayout;
