import React from "react";
import { Link } from "react-router-dom";
import { Box, Grid, Typography, IconButton, Divider, TextField, Button, Stack } from "@mui/material";
import { Facebook, Instagram, Twitter, YouTube, Store, Email, Phone, LocationOn } from "@mui/icons-material";

const Footer = () => {
  return (
    <Box component="footer" sx={{ bgcolor: "#1a1a2e", color: "rgba(255,255,255,0.8)", pt: 6, pb: 3, mt: "auto" }}>
      <Box sx={{ maxWidth: 1200, mx: "auto", px: { xs: 2, md: 4 } }}>
        <Grid container spacing={4}>
          {/* Brand */}
          <Grid item xs={12} md={4}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
              <Box sx={{ width: 40, height: 40, borderRadius: "10px", background: "linear-gradient(135deg, #E53935, #FF7043)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Store sx={{ color: "white", fontSize: 22 }} />
              </Box>
              <Typography variant="h6" fontWeight={800} color="white">DailyZone</Typography>
            </Box>
            <Typography variant="body2" color="rgba(255,255,255,0.5)" sx={{ mb: 2, lineHeight: 1.8 }}>
              Nền tảng thương mại điện tử đa người bán hàng đầu Việt Nam. Mua sắm thông minh, giao hàng nhanh chóng.
            </Typography>
            <Stack direction="row" spacing={1}>
              {[Facebook, Instagram, Twitter, YouTube].map((Icon, i) => (
                <IconButton key={i} size="small" sx={{ bgcolor: "rgba(255,255,255,0.1)", color: "white", "&:hover": { bgcolor: "primary.main" } }}>
                  <Icon fontSize="small" />
                </IconButton>
              ))}
            </Stack>
          </Grid>

          {/* Quick Links */}
          <Grid item xs={6} md={2}>
            <Typography variant="subtitle1" fontWeight={700} color="white" mb={2}>Khám phá</Typography>
            {["Trang chủ", "Sản phẩm", "Ưu đãi", "Về chúng tôi"].map((item) => (
              <Typography key={item} variant="body2" color="rgba(255,255,255,0.5)"
                component={Link} to="/" sx={{ display: "block", mb: 1, textDecoration: "none", "&:hover": { color: "#FF7043" } }}>
                {item}
              </Typography>
            ))}
          </Grid>

          {/* Support */}
          <Grid item xs={6} md={2}>
            <Typography variant="subtitle1" fontWeight={700} color="white" mb={2}>Hỗ trợ</Typography>
            {["Trung tâm trợ giúp", "Chính sách hoàn tiền", "Vận chuyển", "Liên hệ"].map((item) => (
              <Typography key={item} variant="body2" color="rgba(255,255,255,0.5)"
                component={Link} to="/" sx={{ display: "block", mb: 1, textDecoration: "none", "&:hover": { color: "#FF7043" } }}>
                {item}
              </Typography>
            ))}
          </Grid>

          {/* Contact + Newsletter */}
          <Grid item xs={12} md={4}>
            <Typography variant="subtitle1" fontWeight={700} color="white" mb={2}>Liên hệ</Typography>
            <Stack spacing={1} mb={2}>
              {[{ Icon: Phone, text: "1800 6996" }, { Icon: Email, text: "support@dailyzone.vn" }, { Icon: LocationOn, text: "TP. Hồ Chí Minh, Việt Nam" }].map(({ Icon, text }) => (
                <Box key={text} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Icon fontSize="small" sx={{ color: "primary.main" }} />
                  <Typography variant="body2" color="rgba(255,255,255,0.6)">{text}</Typography>
                </Box>
              ))}
            </Stack>
            <Typography variant="body2" color="rgba(255,255,255,0.5)" mb={1}>Đăng ký nhận ưu đãi:</Typography>
            <Box sx={{ display: "flex", gap: 1 }}>
              <TextField size="small" placeholder="Email của bạn" variant="outlined"
                sx={{ flex: 1, "& .MuiOutlinedInput-root": { bgcolor: "rgba(255,255,255,0.1)", color: "white", "& fieldset": { borderColor: "rgba(255,255,255,0.2)" } }, "& input::placeholder": { color: "rgba(255,255,255,0.4)" } }} />
              <Button variant="contained" color="primary" size="small" sx={{ whiteSpace: "nowrap" }}>Đăng ký</Button>
            </Box>
          </Grid>
        </Grid>

        <Divider sx={{ borderColor: "rgba(255,255,255,0.1)", my: 3 }} />
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 1 }}>
          <Typography variant="caption" color="rgba(255,255,255,0.4)">
            © 2026 DailyZone. Đồ án môn ReactJS - DHKTPM19ATT
          </Typography>
          <Typography variant="caption" color="rgba(255,255,255,0.4)">
            Nguyễn Nam Trung Nguyên & Nguyễn Thành Long
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default Footer;
