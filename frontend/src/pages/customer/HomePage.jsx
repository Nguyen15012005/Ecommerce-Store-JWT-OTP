import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import {
  Box, Typography, Grid, Button, Container, Chip, Paper,
  Skeleton, IconButton,
} from "@mui/material";
import {
  ArrowForwardIos, ArrowBackIos, FlashOn, LocalShipping,
  Security, SupportAgent, CachedOutlined,
} from "@mui/icons-material";
import { fetchFeaturedProductsThunk, fetchCategoriesThunk } from "../../features/product/productSlice";
import { setFilter } from "../../features/product/productSlice";
import ProductCard from "../../components/common/ProductCard";
import { ProductCardSkeleton } from "../../components/common/LoadingSkeleton";

// Countdown timer hook
const useCountdown = (targetDate) => {
  const [timeLeft, setTimeLeft] = useState({});
  useEffect(() => {
    const interval = setInterval(() => {
      const diff = new Date(targetDate) - new Date();
      if (diff <= 0) { clearInterval(interval); return; }
      setTimeLeft({
        h: Math.floor((diff / (1000 * 60 * 60)) % 24),
        m: Math.floor((diff / (1000 * 60)) % 60),
        s: Math.floor((diff / 1000) % 60),
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [targetDate]);
  return timeLeft;
};

const bannerSlides = [
  {
    id: 1, title: "Siêu Sale Tháng 5", subtitle: "Giảm đến 70% hàng nghìn sản phẩm",
    cta: "Mua ngay", link: "/products",
    bg: "linear-gradient(135deg, #E53935 0%, #FF7043 50%, #FF5722 100%)",
    badge: "Flash Sale",
  },
  {
    id: 2, title: "Hàng Mới Về", subtitle: "Sản phẩm mới nhất từ các thương hiệu nổi tiếng",
    cta: "Khám phá", link: "/products",
    bg: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)",
    badge: "Mới",
  },
  {
    id: 3, title: "Miễn Phí Vận Chuyển", subtitle: "Cho đơn hàng từ 500.000đ trên toàn quốc",
    cta: "Xem ngay", link: "/products",
    bg: "linear-gradient(135deg, #FF7043 0%, #FFA726 100%)",
    badge: "Ưu đãi",
  },
];

const categoryIcons = ["👗", "👔", "🥿", "💄", "📱", "🏠", "⚽", "📚"];

const benefits = [
  { icon: <LocalShipping sx={{ fontSize: 32 }} />, title: "Miễn phí vận chuyển", desc: "Đơn từ 500.000đ" },
  { icon: <Security sx={{ fontSize: 32 }} />, title: "Thanh toán an toàn", desc: "Bảo mật 100%" },
  { icon: <CachedOutlined sx={{ fontSize: 32 }} />, title: "Đổi trả dễ dàng", desc: "Trong vòng 7 ngày" },
  { icon: <SupportAgent sx={{ fontSize: 32 }} />, title: "Hỗ trợ 24/7", desc: "Luôn sẵn sàng giúp" },
];

const CustomArrow = ({ direction, onClick }) => (
  <IconButton
    onClick={onClick}
    sx={{
      position: "absolute", [direction === "prev" ? "left" : "right"]: 16, top: "50%",
      transform: "translateY(-50%)", zIndex: 10,
      bgcolor: "rgba(255,255,255,0.9)", color: "text.primary",
      boxShadow: 3, width: 44, height: 44,
      "&:hover": { bgcolor: "white", transform: "translateY(-50%) scale(1.1)" },
    }}
  >
    {direction === "prev" ? <ArrowBackIos sx={{ fontSize: 18, ml: 0.5 }} /> : <ArrowForwardIos sx={{ fontSize: 18 }} />}
  </IconButton>
);

const HomePage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { featuredProducts, categories, loading } = useSelector((s) => s.product);
  const dealEnd = new Date(Date.now() + 8 * 60 * 60 * 1000);
  const countdown = useCountdown(dealEnd);

  useEffect(() => {
    dispatch(fetchFeaturedProductsThunk());
    dispatch(fetchCategoriesThunk());
  }, [dispatch]);

  const sliderSettings = {
    dots: true, infinite: true, speed: 600, slidesToShow: 1,
    slidesToScroll: 1, autoplay: true, autoplaySpeed: 4000,
    prevArrow: <CustomArrow direction="prev" />,
    nextArrow: <CustomArrow direction="next" />,
  };

  const handleCategoryClick = (cat) => {
    dispatch(setFilter({ category: cat.id || cat.name }));
    navigate("/products");
  };

  const TimeBox = ({ val, label }) => (
    <Box sx={{ textAlign: "center" }}>
      <Box sx={{
        width: 52, height: 52, bgcolor: "white", color: "primary.main",
        borderRadius: 2, display: "flex", alignItems: "center", justifyContent: "center",
        fontWeight: 800, fontSize: 22, boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
      }}>
        {String(val ?? 0).padStart(2, "0")}
      </Box>
      <Typography variant="caption" color="rgba(255,255,255,0.8)" mt={0.5} display="block">
        {label}
      </Typography>
    </Box>
  );

  return (
    <Box sx={{ bgcolor: "background.default" }}>
      {/* Hero Banner Carousel */}
      <Box sx={{ position: "relative", "& .slick-dots": { bottom: 16 } }}>
        <Slider {...sliderSettings}>
          {bannerSlides.map((slide) => (
            <Box key={slide.id}>
              <Box sx={{
                background: slide.bg, minHeight: { xs: 280, md: 420 },
                display: "flex !important", alignItems: "center", px: { xs: 4, md: 10 },
                position: "relative", overflow: "hidden",
              }}>
                {/* Decorative circles */}
                <Box sx={{ position: "absolute", right: -80, top: -80, width: 400, height: 400, borderRadius: "50%", bgcolor: "rgba(255,255,255,0.06)" }} />
                <Box sx={{ position: "absolute", right: 40, bottom: -100, width: 300, height: 300, borderRadius: "50%", bgcolor: "rgba(255,255,255,0.04)" }} />
                <Box sx={{ position: "relative", zIndex: 1, maxWidth: 560 }}>
                  <Chip label={slide.badge} size="small" sx={{ bgcolor: "rgba(255,255,255,0.2)", color: "white", mb: 1.5, fontWeight: 700 }} />
                  <Typography variant="h3" fontWeight={800} color="white" sx={{ fontSize: { xs: "1.8rem", md: "2.8rem" }, mb: 1.5, lineHeight: 1.2 }}>
                    {slide.title}
                  </Typography>
                  <Typography variant="body1" color="rgba(255,255,255,0.85)" mb={3} sx={{ fontSize: { xs: 14, md: 16 } }}>
                    {slide.subtitle}
                  </Typography>
                  <Button variant="contained" size="large" component={Link} to={slide.link}
                    sx={{ bgcolor: "white", color: "primary.main", fontWeight: 700, "&:hover": { bgcolor: "rgba(255,255,255,0.9)", transform: "translateY(-2px)", boxShadow: "0 8px 25px rgba(0,0,0,0.2)" }, transition: "all 0.2s" }}>
                    {slide.cta} →
                  </Button>
                </Box>
              </Box>
            </Box>
          ))}
        </Slider>
      </Box>

      {/* Benefits Row */}
      <Box sx={{ bgcolor: "white", py: 3, borderBottom: "1px solid", borderColor: "divider" }}>
        <Container maxWidth="lg">
          <Grid container spacing={2}>
            {benefits.map((b, i) => (
              <Grid item xs={6} md={3} key={i}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                  <Box sx={{ color: "primary.main" }}>{b.icon}</Box>
                  <Box>
                    <Typography variant="body2" fontWeight={700}>{b.title}</Typography>
                    <Typography variant="caption" color="text.secondary">{b.desc}</Typography>
                  </Box>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 5 }}>
        {/* Categories */}
        <Box sx={{ mb: 6 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
            <Box>
              <Typography variant="h5" fontWeight={800}>Danh mục sản phẩm</Typography>
              <Typography variant="body2" color="text.secondary">Khám phá hàng nghìn sản phẩm theo danh mục</Typography>
            </Box>
            <Button variant="outlined" color="primary" component={Link} to="/products" endIcon={<ArrowForwardIos sx={{ fontSize: 14 }} />}>
              Xem tất cả
            </Button>
          </Box>
          <Grid container spacing={2}>
            {(categories.length > 0 ? categories : Array.from({ length: 8 })).slice(0, 8).map((cat, i) => (
              <Grid item xs={6} sm={3} md={1.5} key={i}>
                {cat ? (
                  <Paper
                    onClick={() => handleCategoryClick(cat)}
                    elevation={0}
                    sx={{
                      p: 2.5, textAlign: "center", cursor: "pointer", borderRadius: 3,
                      border: "1px solid", borderColor: "divider", bgcolor: "white",
                      transition: "all 0.2s",
                      "&:hover": { borderColor: "primary.main", bgcolor: "rgba(229,57,53,0.03)", transform: "translateY(-4px)", boxShadow: "0 8px 25px rgba(229,57,53,0.12)" },
                    }}
                  >
                    <Typography sx={{ fontSize: 32, mb: 1 }}>{categoryIcons[i] || "🛍️"}</Typography>
                    <Typography variant="caption" fontWeight={600} noWrap display="block">{cat.name}</Typography>
                  </Paper>
                ) : (
                  <Skeleton variant="rectangular" height={100} sx={{ borderRadius: 3 }} />
                )}
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* Flash Deal Countdown */}
        <Box sx={{
          mb: 6, p: { xs: 3, md: 4 }, borderRadius: 4,
          background: "linear-gradient(135deg, #E53935 0%, #FF5722 100%)",
          position: "relative", overflow: "hidden",
        }}>
          <Box sx={{ position: "absolute", right: -50, top: -50, width: 250, height: 250, borderRadius: "50%", bgcolor: "rgba(255,255,255,0.05)" }} />
          <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 3, position: "relative", zIndex: 1 }}>
            <Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                <FlashOn sx={{ color: "#FFD700", fontSize: 28 }} />
                <Typography variant="h5" fontWeight={800} color="white">Flash Deal hôm nay</Typography>
              </Box>
              <Typography variant="body2" color="rgba(255,255,255,0.8)">Ưu đãi kết thúc sau:</Typography>
            </Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <TimeBox val={countdown.h} label="Giờ" />
              <Typography variant="h4" fontWeight={800} color="white" mt={-2}>:</Typography>
              <TimeBox val={countdown.m} label="Phút" />
              <Typography variant="h4" fontWeight={800} color="white" mt={-2}>:</Typography>
              <TimeBox val={countdown.s} label="Giây" />
            </Box>
            <Button variant="contained" size="large" component={Link} to="/products"
              sx={{ bgcolor: "white", color: "primary.main", fontWeight: 700, "&:hover": { bgcolor: "rgba(255,255,255,0.9)" } }}>
              Xem deal ngay
            </Button>
          </Box>
        </Box>

        {/* Featured Products */}
        <Box>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
            <Box>
              <Typography variant="h5" fontWeight={800}>Sản phẩm nổi bật</Typography>
              <Typography variant="body2" color="text.secondary">Được yêu thích nhất tại DailyZone</Typography>
            </Box>
            <Button variant="outlined" color="primary" component={Link} to="/products" endIcon={<ArrowForwardIos sx={{ fontSize: 14 }} />}>
              Xem tất cả
            </Button>
          </Box>
          <Grid container spacing={2}>
            {loading
              ? Array.from({ length: 8 }).map((_, i) => (
                <Grid item xs={6} sm={4} md={3} key={i}><ProductCardSkeleton /></Grid>
              ))
              : (featuredProducts.length > 0 ? featuredProducts : []).slice(0, 8).map((product) => (
                <Grid item xs={6} sm={4} md={3} key={product.id}>
                  <ProductCard product={product} />
                </Grid>
              ))
            }
          </Grid>
        </Box>

        {/* CTA Banner */}
        <Box sx={{
          mt: 6, p: { xs: 4, md: 6 }, borderRadius: 4, textAlign: "center",
          background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)",
        }}>
          <Typography variant="h4" fontWeight={800} color="white" mb={1}>
            Bắt đầu bán hàng cùng DailyZone
          </Typography>
          <Typography variant="body1" color="rgba(255,255,255,0.7)" mb={3}>
            Tiếp cận hàng triệu khách hàng. Đăng ký người bán ngay hôm nay!
          </Typography>
          <Button variant="contained" color="primary" size="large"
            sx={{ background: "linear-gradient(135deg, #E53935, #FF7043)", px: 4 }}>
            Đăng ký bán hàng
          </Button>
        </Box>
      </Container>
    </Box>
  );
};

export default HomePage;
