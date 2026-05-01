import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Box, Container, Grid, Typography, Button, Tabs, Tab, Chip,
  Divider, Avatar, Rating, Paper, Skeleton, CircularProgress,
  TextField, IconButton, Breadcrumbs,
} from "@mui/material";
import {
  ShoppingCart, Favorite, FavoriteBorder, Share, Store,
  LocalShipping, Security, Star, ArrowBack,
} from "@mui/icons-material";
import { fetchProductDetailThunk, clearProduct } from "../../features/product/productSlice";
import { addToCartThunk } from "../../features/cart/cartSlice";
import { addToWishlistThunk, removeFromWishlistThunk, selectWishlistIds } from "../../features/wishlist/wishlistSlice";
import QuantityInput from "../../components/common/QuantityInput";
import StarRating from "../../components/common/StarRating";
import { DetailSkeleton } from "../../components/common/LoadingSkeleton";
import EmptyState from "../../components/common/EmptyState";
import { productApi } from "../../api/productApi";
import ProductCard from "../../components/common/ProductCard";
import { toast } from "react-toastify";

const formatPrice = (p) => p?.toLocaleString("vi-VN", { style: "currency", currency: "VND" }) || "0 ₫";

const ProductDetailPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { currentProduct: product, detailLoading, error } = useSelector((s) => s.product);
  const { isAuthenticated } = useSelector((s) => s.auth);
  const wishlistIds = useSelector(selectWishlistIds);

  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [tab, setTab] = useState(0);
  const [reviews, setReviews] = useState([]);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewText, setReviewText] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [submittingReview, setSubmittingReview] = useState(false);

  const isFav = wishlistIds.includes(Number(id));

  useEffect(() => {
    dispatch(fetchProductDetailThunk(id));
    setActiveImage(0);
    setQuantity(1);
    window.scrollTo(0, 0);
    return () => dispatch(clearProduct());
  }, [id, dispatch]);

  useEffect(() => {
    if (product) {
      // Load reviews and related
      setReviewLoading(true);
      productApi.getReviews(id).then((r) => setReviews(r.data || [])).catch(() => {}).finally(() => setReviewLoading(false));
      productApi.getRelatedProducts(id).then((r) => setRelatedProducts(r.data?.slice(0, 4) || [])).catch(() => {});
    }
  }, [product]);

  const handleAddToCart = () => {
    if (!isAuthenticated) { window.location.href = "/login"; return; }
    dispatch(addToCartThunk({ productId: id, quantity }));
  };

  const handleWishlist = () => {
    if (!isAuthenticated) { window.location.href = "/login"; return; }
    isFav ? dispatch(removeFromWishlistThunk(Number(id))) : dispatch(addToWishlistThunk(Number(id)));
  };

  const handleSubmitReview = async () => {
    if (!isAuthenticated) { toast.info("Vui lòng đăng nhập để đánh giá"); return; }
    if (!reviewText.trim()) { toast.error("Vui lòng nhập nội dung đánh giá"); return; }
    setSubmittingReview(true);
    try {
      await productApi.reviewProduct(id, { rating: reviewRating, comment: reviewText });
      toast.success("Đánh giá thành công!");
      setReviewText("");
      const r = await productApi.getReviews(id);
      setReviews(r.data || []);
    } catch { toast.error("Đánh giá thất bại"); }
    finally { setSubmittingReview(false); }
  };

  if (detailLoading) return <Container maxWidth="lg" sx={{ py: 4 }}><DetailSkeleton /></Container>;
  if (error || !product) return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <EmptyState type="error" title="Không tìm thấy sản phẩm" actionLabel="Quay lại" onAction={() => window.history.back()} />
    </Container>
  );

  const images = product.images?.length > 0 ? product.images : ["https://via.placeholder.com/500x500?text=No+Image"];
  const discount = product.discountPercent || 0;

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      {/* Breadcrumb */}
      <Breadcrumbs sx={{ mb: 2, fontSize: 14 }}>
        <Link to="/" style={{ color: "inherit", textDecoration: "none" }}>Trang chủ</Link>
        <Link to="/products" style={{ color: "inherit", textDecoration: "none" }}>Sản phẩm</Link>
        <Typography color="text.primary" noWrap sx={{ maxWidth: 200, fontSize: 14 }}>{product.title}</Typography>
      </Breadcrumbs>

      {/* Main Product Section */}
      <Grid container spacing={4}>
        {/* Image Gallery */}
        <Grid item xs={12} md={5}>
          <Box sx={{ position: "relative" }}>
            <Box sx={{
              borderRadius: 3, overflow: "hidden", border: "1px solid", borderColor: "divider",
              aspectRatio: "1", mb: 1.5, bgcolor: "white", position: "relative",
            }}>
              <Box component="img" src={images[activeImage]} alt={product.title}
                sx={{ width: "100%", height: "100%", objectFit: "contain", p: 2, transition: "all 0.2s" }} />
              {discount > 0 && (
                <Chip label={`-${discount}%`} color="primary" sx={{ position: "absolute", top: 12, left: 12, fontWeight: 700 }} />
              )}
            </Box>
            <Box sx={{ display: "flex", gap: 1, overflowX: "auto", pb: 0.5 }}>
              {images.map((img, i) => (
                <Box key={i} onClick={() => setActiveImage(i)} sx={{
                  width: 70, height: 70, flexShrink: 0, borderRadius: 2, overflow: "hidden",
                  border: "2px solid", borderColor: activeImage === i ? "primary.main" : "divider",
                  cursor: "pointer", transition: "all 0.15s", bgcolor: "white",
                  "&:hover": { borderColor: "primary.main" },
                }}>
                  <Box component="img" src={img} alt="" sx={{ width: "100%", height: "100%", objectFit: "contain", p: 0.5 }} />
                </Box>
              ))}
            </Box>
          </Box>
        </Grid>

        {/* Product Info */}
        <Grid item xs={12} md={7}>
          {product.seller?.sellerName && (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
              <Store fontSize="small" color="action" />
              <Typography variant="body2" color="text.secondary" component={Link} to="/products"
                sx={{ textDecoration: "none", "&:hover": { color: "primary.main" } }}>
                {product.seller.sellerName}
              </Typography>
            </Box>
          )}
          <Typography variant="h4" fontWeight={800} mb={1.5} sx={{ lineHeight: 1.3, fontSize: { xs: "1.4rem", md: "2rem" } }}>
            {product.title}
          </Typography>

          {/* Rating */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
            <StarRating value={product.numRatings || 0} readOnly showCount count={product.numReviews || 0} />
            <Typography variant="body2" color="text.secondary">|</Typography>
            <Typography variant="body2" color="text.secondary">Đã bán: {product.quantity || 0}+</Typography>
          </Box>

          {/* Price */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2, p: 2, bgcolor: "rgba(229,57,53,0.04)", borderRadius: 2 }}>
            <Typography variant="h4" fontWeight={800} color="primary.main">
              {formatPrice(product.sellingPrice)}
            </Typography>
            {product.mrpPrice && product.mrpPrice > product.sellingPrice && (
              <>
                <Typography variant="h6" color="text.disabled" sx={{ textDecoration: "line-through" }}>
                  {formatPrice(product.mrpPrice)}
                </Typography>
                <Chip label={`Tiết kiệm ${formatPrice(product.mrpPrice - product.sellingPrice)}`} color="primary" size="small" sx={{ fontWeight: 700 }} />
              </>
            )}
          </Box>

          {/* Short Description */}
          {product.description && (
            <Typography variant="body2" color="text.secondary" mb={2} sx={{ lineHeight: 1.8 }}>
              {product.description?.slice(0, 200)}{product.description?.length > 200 ? "..." : ""}
            </Typography>
          )}

          <Divider sx={{ my: 2 }} />

          {/* Quantity */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 3, mb: 3, flexWrap: "wrap" }}>
            <Typography variant="body2" fontWeight={600}>Số lượng:</Typography>
            <QuantityInput value={quantity} onChange={setQuantity} max={product.quantity || 999} />
            <Typography variant="body2" color="text.secondary">
              {product.quantity > 0 ? `Còn ${product.quantity} sản phẩm` : <Chip label="Hết hàng" color="error" size="small" />}
            </Typography>
          </Box>

          {/* Action Buttons */}
          <Box sx={{ display: "flex", gap: 2, mb: 3, flexWrap: "wrap" }}>
            <Button variant="contained" color="primary" size="large" startIcon={<ShoppingCart />}
              onClick={handleAddToCart} disabled={product.quantity === 0}
              sx={{ flex: 1, minWidth: 160, background: "linear-gradient(135deg, #E53935, #FF7043)", py: 1.5 }}>
              Thêm vào giỏ hàng
            </Button>
            <IconButton onClick={handleWishlist} size="large"
              sx={{ border: "1px solid", borderColor: "divider", borderRadius: 2, "&:hover": { borderColor: "primary.main" } }}>
              {isFav ? <Favorite color="error" /> : <FavoriteBorder />}
            </IconButton>
          </Box>

          {/* Benefits */}
          <Box sx={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
            {[
              { icon: <LocalShipping fontSize="small" />, text: "Miễn phí vận chuyển từ 500k" },
              { icon: <Security fontSize="small" />, text: "Bảo hành chính hãng" },
            ].map(({ icon, text }) => (
              <Box key={text} sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                <Box color="success.main">{icon}</Box>
                <Typography variant="caption" color="text.secondary">{text}</Typography>
              </Box>
            ))}
          </Box>
        </Grid>
      </Grid>

      {/* Tabs: Description & Reviews */}
      <Box sx={{ mt: 5 }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} indicatorColor="primary" textColor="primary" sx={{ borderBottom: 1, borderColor: "divider", mb: 3 }}>
          <Tab label="Mô tả sản phẩm" />
          <Tab label={`Đánh giá (${reviews.length})`} />
        </Tabs>

        {tab === 0 && (
          <Paper elevation={0} sx={{ p: 3, border: "1px solid", borderColor: "divider", borderRadius: 3 }}>
            <Typography variant="body1" sx={{ lineHeight: 2, whiteSpace: "pre-line" }}>
              {product.description || "Không có mô tả cho sản phẩm này."}
            </Typography>
          </Paper>
        )}

        {tab === 1 && (
          <Box>
            {/* Write Review */}
            <Paper elevation={0} sx={{ p: 3, border: "1px solid", borderColor: "divider", borderRadius: 3, mb: 3 }}>
              <Typography variant="subtitle1" fontWeight={700} mb={2}>Viết đánh giá</Typography>
              <Box sx={{ mb: 1.5 }}>
                <Typography variant="body2" mb={0.5}>Đánh giá của bạn:</Typography>
                <Rating value={reviewRating} onChange={(_, v) => setReviewRating(v)} size="large" sx={{ color: "#FFB300" }} />
              </Box>
              <TextField fullWidth multiline rows={3} placeholder="Chia sẻ trải nghiệm của bạn về sản phẩm này..."
                value={reviewText} onChange={(e) => setReviewText(e.target.value)} sx={{ mb: 1.5 }} />
              <Button variant="contained" color="primary" onClick={handleSubmitReview} disabled={submittingReview}>
                {submittingReview ? "Đang gửi..." : "Gửi đánh giá"}
              </Button>
            </Paper>

            {/* Reviews List */}
            {reviewLoading ? (
              <Box sx={{ display: "flex", gap: 2, flexDirection: "column" }}>
                {[1, 2].map((i) => (
                  <Paper key={i} elevation={0} sx={{ p: 3, border: "1px solid", borderColor: "divider", borderRadius: 3 }}>
                    <Box sx={{ display: "flex", gap: 2 }}>
                      <Skeleton variant="circular" width={40} height={40} />
                      <Box sx={{ flex: 1 }}>
                        <Skeleton width="30%" height={20} />
                        <Skeleton width="60%" height={16} sx={{ mt: 0.5 }} />
                        <Skeleton width="90%" height={16} sx={{ mt: 1 }} />
                      </Box>
                    </Box>
                  </Paper>
                ))}
              </Box>
            ) : reviews.length === 0 ? (
              <EmptyState type="default" title="Chưa có đánh giá nào" description="Hãy là người đầu tiên đánh giá sản phẩm này!" />
            ) : (
              reviews.map((review, i) => (
                <Paper key={i} elevation={0} sx={{ p: 3, border: "1px solid", borderColor: "divider", borderRadius: 3, mb: 2 }}>
                  <Box sx={{ display: "flex", gap: 2 }}>
                    <Avatar sx={{ bgcolor: "primary.main", width: 40, height: 40 }}>
                      {review.user?.fullName?.[0] || "U"}
                    </Avatar>
                    <Box sx={{ flex: 1 }}>
                      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                        <Typography variant="subtitle2" fontWeight={700}>{review.user?.fullName || "Người dùng"}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {new Date(review.createdAt).toLocaleDateString("vi-VN")}
                        </Typography>
                      </Box>
                      <Rating value={review.rating} readOnly size="small" sx={{ my: 0.5, color: "#FFB300" }} />
                      <Typography variant="body2" color="text.secondary">{review.comment}</Typography>
                    </Box>
                  </Box>
                </Paper>
              ))
            )}
          </Box>
        )}
      </Box>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <Box sx={{ mt: 5 }}>
          <Typography variant="h6" fontWeight={700} mb={2}>Sản phẩm tương tự</Typography>
          <Grid container spacing={2}>
            {relatedProducts.map((p) => (
              <Grid item xs={6} sm={3} key={p.id}>
                <ProductCard product={p} />
              </Grid>
            ))}
          </Grid>
        </Box>
      )}
    </Container>
  );
};

export default ProductDetailPage;
