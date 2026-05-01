import React from "react";
import { Box, Rating as MuiRating, Typography } from "@mui/material";
import { Star } from "@mui/icons-material";

const StarRating = ({
  value = 0,
  readOnly = true,
  onChange,
  showCount = false,
  count = 0,
  size = "small",
  precision = 0.5,
}) => {
  return (
    <Box sx={{ display: "inline-flex", alignItems: "center", gap: 0.5 }}>
      <MuiRating
        value={value}
        readOnly={readOnly}
        onChange={(_, newVal) => onChange && onChange(newVal)}
        precision={precision}
        size={size}
        emptyIcon={<Star fontSize="inherit" />}
        sx={{ color: "#FFB300" }}
      />
      {showCount && (
        <Typography variant="caption" color="text.secondary">
          ({count})
        </Typography>
      )}
    </Box>
  );
};

export default StarRating;
