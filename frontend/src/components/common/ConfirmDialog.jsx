import React from "react";
import { Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, Button, Box, Typography } from "@mui/material";
import { WarningAmber } from "@mui/icons-material";

const ConfirmDialog = ({
  open,
  onClose,
  onConfirm,
  title = "Xác nhận",
  message = "Bạn có chắc chắn muốn thực hiện hành động này?",
  confirmText = "Xác nhận",
  cancelText = "Hủy",
  confirmColor = "error",
  loading = false,
}) => (
  <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth
    PaperProps={{ sx: { borderRadius: 3 } }}>
    <DialogTitle sx={{ pb: 1 }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
        <Box sx={{ width: 40, height: 40, borderRadius: "50%", bgcolor: "error.light", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <WarningAmber color="error" />
        </Box>
        <Typography variant="h6" fontWeight={700}>{title}</Typography>
      </Box>
    </DialogTitle>
    <DialogContent>
      <DialogContentText>{message}</DialogContentText>
    </DialogContent>
    <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
      <Button onClick={onClose} variant="outlined" disabled={loading}>
        {cancelText}
      </Button>
      <Button onClick={onConfirm} variant="contained" color={confirmColor} disabled={loading}
        sx={{ minWidth: 100 }}>
        {loading ? "Đang xử lý..." : confirmText}
      </Button>
    </DialogActions>
  </Dialog>
);

export default ConfirmDialog;
