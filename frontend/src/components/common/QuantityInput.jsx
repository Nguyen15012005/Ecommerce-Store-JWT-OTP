import React from "react";
import { Box, IconButton, Typography, TextField } from "@mui/material";
import { Add, Remove } from "@mui/icons-material";

const QuantityInput = ({ value = 1, onChange, min = 1, max = 999, disabled = false }) => {
  const handleDecrement = () => { if (value > min) onChange(value - 1); };
  const handleIncrement = () => { if (value < max) onChange(value + 1); };
  const handleChange = (e) => {
    const v = parseInt(e.target.value, 10);
    if (!isNaN(v) && v >= min && v <= max) onChange(v);
  };

  return (
    <Box sx={{
      display: "inline-flex", alignItems: "center", border: "1px solid", borderColor: "divider",
      borderRadius: "10px", overflow: "hidden", bgcolor: "white",
    }}>
      <IconButton
        size="small" onClick={handleDecrement} disabled={disabled || value <= min}
        sx={{ borderRadius: 0, px: 1, "&:hover": { bgcolor: "primary.light", color: "white" } }}
      >
        <Remove fontSize="small" />
      </IconButton>
      <TextField
        value={value}
        onChange={handleChange}
        disabled={disabled}
        inputProps={{ min, max, style: { textAlign: "center", padding: "4px 0", width: 36, fontWeight: 600 } }}
        variant="standard"
        InputProps={{ disableUnderline: true }}
        sx={{ "& input": { fontSize: 14 } }}
      />
      <IconButton
        size="small" onClick={handleIncrement} disabled={disabled || value >= max}
        sx={{ borderRadius: 0, px: 1, "&:hover": { bgcolor: "primary.light", color: "white" } }}
      >
        <Add fontSize="small" />
      </IconButton>
    </Box>
  );
};

export default QuantityInput;
