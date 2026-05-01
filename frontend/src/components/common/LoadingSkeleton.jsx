import React from "react";
import { Box, Skeleton, Grid } from "@mui/material";

export const ProductCardSkeleton = () => (
  <Box sx={{ borderRadius: 2, overflow: "hidden", bgcolor: "white", boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
    <Skeleton variant="rectangular" height={220} animation="wave" />
    <Box sx={{ p: 1.5 }}>
      <Skeleton width="60%" height={16} animation="wave" />
      <Skeleton width="90%" height={20} animation="wave" sx={{ mt: 0.5 }} />
      <Skeleton width="40%" height={16} animation="wave" sx={{ mt: 0.5 }} />
      <Skeleton width="50%" height={22} animation="wave" sx={{ mt: 0.5 }} />
    </Box>
  </Box>
);

export const ProductGridSkeleton = ({ count = 8, cols = 4 }) => (
  <Grid container spacing={2}>
    {Array.from({ length: count }).map((_, i) => (
      <Grid item xs={6} sm={4} md={12 / cols} key={i}>
        <ProductCardSkeleton />
      </Grid>
    ))}
  </Grid>
);

export const TableSkeleton = ({ rows = 5, cols = 5 }) => (
  <Box>
    {Array.from({ length: rows }).map((_, i) => (
      <Box key={i} sx={{ display: "flex", gap: 2, p: 1.5, borderBottom: "1px solid", borderColor: "divider" }}>
        {Array.from({ length: cols }).map((_, j) => (
          <Skeleton key={j} width={`${100 / cols}%`} height={20} animation="wave" />
        ))}
      </Box>
    ))}
  </Box>
);

export const DetailSkeleton = () => (
  <Box sx={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
    <Skeleton variant="rectangular" width={400} height={400} sx={{ borderRadius: 2, flexShrink: 0 }} />
    <Box sx={{ flex: 1, minWidth: 260 }}>
      <Skeleton width="80%" height={36} />
      <Skeleton width="50%" height={24} sx={{ mt: 1 }} />
      <Skeleton width="40%" height={32} sx={{ mt: 2 }} />
      <Skeleton width="100%" height={100} sx={{ mt: 2 }} />
      <Skeleton width="60%" height={48} sx={{ mt: 2 }} />
    </Box>
  </Box>
);

const LoadingSkeleton = ({ type = "grid", ...props }) => {
  if (type === "table") return <TableSkeleton {...props} />;
  if (type === "detail") return <DetailSkeleton />;
  return <ProductGridSkeleton {...props} />;
};

export default LoadingSkeleton;
