import React, { useEffect, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams, useNavigate } from "react-router-dom";
import {
  Box, Grid, Typography, Container, Paper, Slider, FormGroup, FormControlLabel,
  Checkbox, Radio, RadioGroup, FormControl, FormLabel, Pagination, Select, MenuItem,
  InputLabel, Divider, Button, Chip, Rating, Drawer, IconButton, useMediaQuery, useTheme, Accordion, AccordionSummary, AccordionDetails,
} from "@mui/material";
import { FilterList, Close, ExpandMore, Tune } from "@mui/icons-material";
import { fetchProductsThunk, fetchCategoriesThunk, setFilter, setPage, resetFilters } from "../../features/product/productSlice";
import ProductCard from "../../components/common/ProductCard";
import { ProductGridSkeleton } from "../../components/common/LoadingSkeleton";
import EmptyState from "../../components/common/EmptyState";

const sortOptions = [
  { value: "newest", label: "Mới nhất" },
  { value: "price_asc", label: "Giá tăng dần" },
  { value: "price_desc", label: "Giá giảm dần" },
  { value: "best_selling", label: "Bán chạy nhất" },
  { value: "top_rated", label: "Đánh giá cao nhất" },
];

const ProductListPage = () => {
  const dispatch = useDispatch();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFilterOpen, setMobileFilterOpen] = React.useState(false);

  const { products, totalPages, totalElements, categories, filters, loading, error } = useSelector((s) => s.product);

  // Sync URL params → Redux filters on mount
  useEffect(() => {
    const params = Object.fromEntries(searchParams.entries());
    dispatch(setFilter({
      category: params.category || "",
      minPrice: params.minPrice || "",
      maxPrice: params.maxPrice || "",
      minRating: params.minRating || "",
      sort: params.sort || "newest",
      q: params.q || "",
    }));
    dispatch(fetchCategoriesThunk());
  }, []);

  // Sync Redux filters → URL params and trigger fetch
  useEffect(() => {
    const params = {};
    if (filters.category) params.category = filters.category;
    if (filters.minPrice) params.minPrice = filters.minPrice;
    if (filters.maxPrice) params.maxPrice = filters.maxPrice;
    if (filters.minRating) params.minRating = filters.minRating;
    if (filters.sort) params.sort = filters.sort;
    if (filters.q) params.q = filters.q;
    if (filters.page > 0) params.page = filters.page;
    setSearchParams(params);
    dispatch(fetchProductsThunk(filters));
  }, [filters]);

  const handleFilterChange = useCallback((key, value) => {
    dispatch(setFilter({ [key]: value }));
  }, [dispatch]);

  const handlePriceChange = (_, newValue) => {
    dispatch(setFilter({ minPrice: newValue[0], maxPrice: newValue[1] }));
  };

  const handleReset = () => dispatch(resetFilters());

  const activeFilterCount = [filters.category, filters.minPrice, filters.maxPrice, filters.minRating]
    .filter(Boolean).length;

  const FilterSidebar = () => (
    <Paper elevation={0} sx={{ p: 2, border: "1px solid", borderColor: "divider", borderRadius: 3 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
        <Typography variant="subtitle1" fontWeight={700}>Bộ lọc</Typography>
        {activeFilterCount > 0 && (
          <Button size="small" onClick={handleReset} color="primary">Xóa tất cả</Button>
        )}
      </Box>

      <Accordion defaultExpanded elevation={0} sx={{ "&:before": { display: "none" } }}>
        <AccordionSummary expandIcon={<ExpandMore />} sx={{ px: 0 }}>
          <Typography variant="body2" fontWeight={600}>Danh mục</Typography>
        </AccordionSummary>
        <AccordionDetails sx={{ px: 0, pt: 0 }}>
          <FormGroup>
            {categories.map((cat) => (
              <FormControlLabel key={cat.id}
                control={<Checkbox size="small" color="primary"
                  checked={filters.category === String(cat.id)}
                  onChange={(e) => handleFilterChange("category", e.target.checked ? String(cat.id) : "")}
                />}
                label={<Typography variant="body2">{cat.name}</Typography>}
              />
            ))}
          </FormGroup>
        </AccordionDetails>
      </Accordion>

      <Divider sx={{ my: 1 }} />

      <Accordion elevation={0} sx={{ "&:before": { display: "none" } }}>
        <AccordionSummary expandIcon={<ExpandMore />} sx={{ px: 0 }}>
          <Typography variant="body2" fontWeight={600}>Khoảng giá</Typography>
        </AccordionSummary>
        <AccordionDetails sx={{ px: 1 }}>
          <Slider
            value={[Number(filters.minPrice) || 0, Number(filters.maxPrice) || 10000000]}
            onChange={handlePriceChange}
            min={0} max={10000000} step={100000}
            valueLabelDisplay="auto"
            valueLabelFormat={(v) => `${(v / 1000000).toFixed(1)}M`}
            color="primary"
          />
          <Box sx={{ display: "flex", justifyContent: "space-between" }}>
            <Typography variant="caption" color="text.secondary">0đ</Typography>
            <Typography variant="caption" color="text.secondary">10.000.000đ</Typography>
          </Box>
        </AccordionDetails>
      </Accordion>

      <Divider sx={{ my: 1 }} />

      <Accordion elevation={0} sx={{ "&:before": { display: "none" } }}>
        <AccordionSummary expandIcon={<ExpandMore />} sx={{ px: 0 }}>
          <Typography variant="body2" fontWeight={600}>Đánh giá</Typography>
        </AccordionSummary>
        <AccordionDetails sx={{ px: 0, pt: 0 }}>
          <FormControl component="fieldset">
            <RadioGroup value={filters.minRating || ""} onChange={(e) => handleFilterChange("minRating", e.target.value)}>
              {[5, 4, 3].map((star) => (
                <FormControlLabel key={star} value={String(star)}
                  control={<Radio size="small" color="primary" />}
                  label={
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                      <Rating value={star} readOnly size="small" />
                      <Typography variant="caption">trở lên</Typography>
                    </Box>
                  }
                />
              ))}
            </RadioGroup>
          </FormControl>
        </AccordionDetails>
      </Accordion>
    </Paper>
  );

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      {/* Header */}
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3, flexWrap: "wrap", gap: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={800}>
            {filters.q ? `Kết quả tìm kiếm: "${filters.q}"` : "Tất cả sản phẩm"}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {totalElements} sản phẩm tìm thấy
          </Typography>
        </Box>
        <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
          {isMobile && (
            <Button startIcon={<Tune />} variant="outlined" onClick={() => setMobileFilterOpen(true)}
              endIcon={activeFilterCount > 0 ? <Chip label={activeFilterCount} size="small" color="primary" /> : null}>
              Lọc
            </Button>
          )}
          <FormControl size="small" sx={{ minWidth: 180 }}>
            <InputLabel>Sắp xếp</InputLabel>
            <Select value={filters.sort || "newest"} label="Sắp xếp"
              onChange={(e) => handleFilterChange("sort", e.target.value)}>
              {sortOptions.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      </Box>

      {/* Active Filters */}
      {activeFilterCount > 0 && (
        <Box sx={{ display: "flex", gap: 1, mb: 2, flexWrap: "wrap" }}>
          {filters.category && (
            <Chip label={`Danh mục: ${categories.find((c) => String(c.id) === filters.category)?.name || filters.category}`}
              onDelete={() => handleFilterChange("category", "")} color="primary" variant="outlined" size="small" />
          )}
          {(filters.minPrice || filters.maxPrice) && (
            <Chip label={`Giá: ${(filters.minPrice / 1000).toFixed(0)}k - ${(filters.maxPrice / 1000).toFixed(0)}k`}
              onDelete={() => dispatch(setFilter({ minPrice: "", maxPrice: "" }))} color="primary" variant="outlined" size="small" />
          )}
          {filters.minRating && (
            <Chip label={`Từ ${filters.minRating} sao`}
              onDelete={() => handleFilterChange("minRating", "")} color="primary" variant="outlined" size="small" />
          )}
        </Box>
      )}

      <Grid container spacing={3}>
        {/* Desktop Sidebar */}
        {!isMobile && (
          <Grid item md={2.5}>
            <FilterSidebar />
          </Grid>
        )}

        {/* Products Grid */}
        <Grid item xs={12} md={9.5}>
          {loading ? (
            <ProductGridSkeleton count={12} cols={4} />
          ) : error ? (
            <EmptyState type="error" title="Không thể tải sản phẩm" description={error}
              actionLabel="Thử lại" onAction={() => dispatch(fetchProductsThunk(filters))} />
          ) : products.length === 0 ? (
            <EmptyState type="search" title="Không tìm thấy sản phẩm"
              description="Hãy thử thay đổi bộ lọc hoặc từ khóa tìm kiếm"
              actionLabel="Xóa bộ lọc" onAction={handleReset} />
          ) : (
            <>
              <Grid container spacing={2}>
                {products.map((product) => (
                  <Grid item xs={6} sm={4} md={3} key={product.id}>
                    <ProductCard product={product} />
                  </Grid>
                ))}
              </Grid>
              {totalPages > 1 && (
                <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
                  <Pagination
                    count={totalPages}
                    page={filters.page + 1}
                    onChange={(_, p) => dispatch(setPage(p - 1))}
                    color="primary"
                    shape="rounded"
                    size={isMobile ? "small" : "medium"}
                  />
                </Box>
              )}
            </>
          )}
        </Grid>
      </Grid>

      {/* Mobile Filter Drawer */}
      <Drawer anchor="left" open={mobileFilterOpen} onClose={() => setMobileFilterOpen(false)}>
        <Box sx={{ width: 300, p: 2 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
            <Typography variant="h6" fontWeight={700}>Bộ lọc</Typography>
            <IconButton onClick={() => setMobileFilterOpen(false)}><Close /></IconButton>
          </Box>
          <FilterSidebar />
          <Button fullWidth variant="contained" color="primary" sx={{ mt: 2 }} onClick={() => setMobileFilterOpen(false)}>
            Áp dụng
          </Button>
        </Box>
      </Drawer>
    </Container>
  );
};

export default ProductListPage;
