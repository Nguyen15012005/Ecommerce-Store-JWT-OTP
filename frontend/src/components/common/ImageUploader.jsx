import React, { useCallback, useState } from "react";
import { Box, Typography, IconButton, LinearProgress } from "@mui/material";
import { CloudUpload, Close, Image as ImageIcon } from "@mui/icons-material";

const ImageUploader = ({ images = [], onChange, maxFiles = 5 }) => {
  const [dragging, setDragging] = useState(false);

  const handleFiles = useCallback((files) => {
    const valid = Array.from(files).filter((f) => f.type.startsWith("image/"));
    const remaining = maxFiles - images.length;
    const toAdd = valid.slice(0, remaining).map((f) => ({
      file: f,
      preview: URL.createObjectURL(f),
      name: f.name,
    }));
    onChange([...images, ...toAdd]);
  }, [images, onChange, maxFiles]);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleRemove = (index) => {
    const updated = images.filter((_, i) => i !== index);
    onChange(updated);
  };

  return (
    <Box>
      {/* Drop Zone */}
      <Box
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => document.getElementById("img-upload-input").click()}
        sx={{
          border: "2px dashed", borderColor: dragging ? "primary.main" : "divider",
          borderRadius: 2, p: 4, textAlign: "center", cursor: "pointer",
          bgcolor: dragging ? "rgba(229,57,53,0.04)" : "#FAFAFA",
          transition: "all 0.2s",
          "&:hover": { borderColor: "primary.main", bgcolor: "rgba(229,57,53,0.04)" },
        }}
      >
        <CloudUpload sx={{ fontSize: 48, color: dragging ? "primary.main" : "text.secondary", mb: 1 }} />
        <Typography variant="body2" fontWeight={600}>
          Kéo & thả ảnh vào đây, hoặc <Box component="span" color="primary.main">chọn file</Box>
        </Typography>
        <Typography variant="caption" color="text.secondary">
          PNG, JPG, WEBP (tối đa {maxFiles} ảnh)
        </Typography>
        <input
          id="img-upload-input"
          type="file"
          multiple
          accept="image/*"
          style={{ display: "none" }}
          onChange={(e) => handleFiles(e.target.files)}
        />
      </Box>

      {/* Preview Grid */}
      {images.length > 0 && (
        <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(100px, 1fr))", gap: 1, mt: 2 }}>
          {images.map((img, i) => (
            <Box
              key={i}
              sx={{
                position: "relative", borderRadius: 2, overflow: "hidden",
                border: i === 0 ? "2px solid" : "1px solid", borderColor: i === 0 ? "primary.main" : "divider",
                aspectRatio: "1",
              }}
            >
              <Box component="img" src={img.preview || img.url || img} alt="" sx={{ width: "100%", height: "100%", objectFit: "cover" }} />
              {i === 0 && (
                <Box sx={{ position: "absolute", bottom: 0, left: 0, right: 0, bgcolor: "primary.main", py: 0.3 }}>
                  <Typography variant="caption" color="white" textAlign="center" display="block" fontSize={10}>Ảnh chính</Typography>
                </Box>
              )}
              <IconButton
                size="small"
                onClick={() => handleRemove(i)}
                sx={{
                  position: "absolute", top: 2, right: 2, bgcolor: "rgba(0,0,0,0.5)",
                  color: "white", p: 0.3, "&:hover": { bgcolor: "error.main" },
                }}
              >
                <Close sx={{ fontSize: 14 }} />
              </IconButton>
            </Box>
          ))}
          {images.length < maxFiles && (
            <Box
              onClick={() => document.getElementById("img-upload-input").click()}
              sx={{
                aspectRatio: "1", borderRadius: 2, border: "2px dashed", borderColor: "divider",
                display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                cursor: "pointer", color: "text.secondary", "&:hover": { borderColor: "primary.main", color: "primary.main" },
              }}
            >
              <ImageIcon />
              <Typography variant="caption">Thêm ảnh</Typography>
            </Box>
          )}
        </Box>
      )}
      <Typography variant="caption" color="text.secondary" mt={0.5} display="block">
        {images.length}/{maxFiles} ảnh đã chọn
      </Typography>
    </Box>
  );
};

export default ImageUploader;
