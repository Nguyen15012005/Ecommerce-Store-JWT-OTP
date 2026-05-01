import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Box, Container, Typography, Grid, Button, Paper, IconButton } from "@mui/material";
import { Delete, ShoppingCart } from "@mui/icons-material";
import { fetchWishlistThunk, removeFromWishlistThunk } from "../../features/wishlist/wishlistSlice";
import { addToCartThunk } from "../../features/cart/cartSlice";
import EmptyState from "../../components/common/EmptyState";
import { ProductCardSkeleton } from "../../components/common/LoadingSkeleton";
import ProductCard from "../../components/common/ProductCard";

const WishlistPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, loading } = useSelector((s) => s.wishlist);

  useEffect(() => { dispatch(fetchWishlistThunk()); }, [dispatch]);

  const products = items.map((i) => i.product || i).filter(Boolean);

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Typography variant="h5" fontWeight={800} mb={3}>Sản phẩm yêu thích ({products.length})</Typography>

      {loading ? (
        <Grid container spacing={2}>{Array.from({ length: 4 }).map((_, i) => <Grid item xs={6} sm={3} key={i}><ProductCardSkeleton /></Grid>)}</Grid>
      ) : products.length === 0 ? (
        <EmptyState type="wishlist" title="Chưa có sản phẩm yêu thích" description="Hãy khám phá và lưu những sản phẩm bạn thích"
          actionLabel="Khám phá ngay" onAction={() => navigate("/products")} />
      ) : (
        <Grid container spacing={2}>
          {products.map((product) => (
            <Grid item xs={6} sm={4} md={3} key={product.id}>
              <Box sx={{ position: "relative" }}>
                <ProductCard product={product} />
                <Box sx={{
                  position: "absolute", top: 8, right: 8, display: "flex", flexDirection: "column", gap: 0.5,
                  opacity: 1, zIndex: 2,
                }}>
                  <IconButton size="small" color="error" onClick={() => dispatch(removeFromWishlistThunk(product.id))}
                    sx={{ bgcolor: "white", boxShadow: 1, "&:hover": { bgcolor: "error.light", color: "white" }, width: 32, height: 32 }}>
                    <Delete fontSize="small" />
                  </IconButton>
                </Box>
              </Box>
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
};

export default WishlistPage;
