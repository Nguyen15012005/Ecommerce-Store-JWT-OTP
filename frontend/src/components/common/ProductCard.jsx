import React from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Card, CardMedia, CardContent, CardActions, Typography, IconButton, Box, Chip, Tooltip, Rating } from "@mui/material";
import { ShoppingCart, Favorite, FavoriteBorder, Visibility } from "@mui/icons-material";
import { addToCartThunk } from "../../features/cart/cartSlice";
import { addToWishlistThunk, removeFromWishlistThunk, selectWishlistIds } from "../../features/wishlist/wishlistSlice";

const formatPrice = (price) =>
  price?.toLocaleString("vi-VN", { style: "currency", currency: "VND" }) || "0 ₫";

const ProductCard = ({ product }) => {
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((s) => s.auth);
  const wishlistIds = useSelector(selectWishlistIds);

  if (!product) return null;

  const {
    id, title, sellingPrice, mrpPrice, images, numRatings,
    numReviews, discountPercent, seller,
  } = product;

  const isFav = wishlistIds.includes(id);
  const mainImage = images?.[0] || "https://via.placeholder.com/300x300?text=No+Image";
  const discount = discountPercent || (mrpPrice && sellingPrice ? Math.round((1 - sellingPrice / mrpPrice) * 100) : 0);

  const handleAddToCart = (e) => {
    e.preventDefault();
    if (!isAuthenticated) { window.location.href = "/login"; return; }
    dispatch(addToCartThunk({ productId: id, quantity: 1 }));
  };

  const handleToggleWishlist = (e) => {
    e.preventDefault();
    if (!isAuthenticated) { window.location.href = "/login"; return; }
    isFav ? dispatch(removeFromWishlistThunk(id)) : dispatch(addToWishlistThunk(id));
  };

  return (
    <Card
      component={Link}
      to={`/products/${id}`}
      sx={{
        textDecoration: "none", height: "100%", display: "flex", flexDirection: "column",
        position: "relative", overflow: "hidden", cursor: "pointer",
        "&:hover .product-actions": { opacity: 1, transform: "translateY(0)" },
        "&:hover .product-img": { transform: "scale(1.06)" },
      }}
    >
      {/* Image */}
      <Box sx={{ position: "relative", overflow: "hidden", pt: "100%" }}>
        <CardMedia
          component="img"
          image={mainImage}
          alt={title}
          className="product-img"
          sx={{
            position: "absolute", top: 0, left: 0, width: "100%", height: "100%",
            objectFit: "cover", transition: "transform 0.4s ease",
          }}
        />
        {discount > 0 && (
          <Chip
            label={`-${discount}%`}
            size="small"
            color="primary"
            sx={{ position: "absolute", top: 8, left: 8, fontWeight: 700, fontSize: 11 }}
          />
        )}
        {/* Hover Actions */}
        <Box
          className="product-actions"
          sx={{
            position: "absolute", bottom: 0, left: 0, right: 0,
            display: "flex", justifyContent: "center", gap: 1, p: 1,
            bgcolor: "rgba(0,0,0,0.5)",
            opacity: 0, transform: "translateY(10px)",
            transition: "all 0.25s ease",
          }}
          onClick={(e) => e.preventDefault()}
        >
          <Tooltip title="Xem nhanh">
            <IconButton size="small" sx={{ bgcolor: "white", "&:hover": { bgcolor: "primary.main", color: "white" } }}
              component={Link} to={`/products/${id}`}>
              <Visibility fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Thêm vào giỏ">
            <IconButton size="small" sx={{ bgcolor: "white", "&:hover": { bgcolor: "primary.main", color: "white" } }}
              onClick={handleAddToCart}>
              <ShoppingCart fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title={isFav ? "Bỏ yêu thích" : "Yêu thích"}>
            <IconButton size="small" sx={{ bgcolor: "white", "&:hover": { bgcolor: "primary.main", color: "white" } }}
              onClick={handleToggleWishlist}>
              {isFav ? <Favorite fontSize="small" color="error" /> : <FavoriteBorder fontSize="small" />}
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Content */}
      <CardContent sx={{ flex: 1, pb: 1 }}>
        {seller?.sellerName && (
          <Typography variant="caption" color="text.secondary" noWrap display="block" mb={0.3}>
            {seller.sellerName}
          </Typography>
        )}
        <Typography variant="body2" fontWeight={600} color="text.primary"
          sx={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", lineHeight: 1.4, mb: 0.5 }}>
          {title}
        </Typography>
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 0.5 }}>
          <Rating value={numRatings || 0} readOnly size="small" precision={0.5} sx={{ fontSize: 14 }} />
          <Typography variant="caption" color="text.secondary">({numReviews || 0})</Typography>
        </Box>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
          <Typography variant="subtitle2" fontWeight={700} color="primary.main">
            {formatPrice(sellingPrice)}
          </Typography>
          {mrpPrice && mrpPrice > sellingPrice && (
            <Typography variant="caption" color="text.secondary" sx={{ textDecoration: "line-through" }}>
              {formatPrice(mrpPrice)}
            </Typography>
          )}
        </Box>
      </CardContent>
    </Card>
  );
};

export default ProductCard;
