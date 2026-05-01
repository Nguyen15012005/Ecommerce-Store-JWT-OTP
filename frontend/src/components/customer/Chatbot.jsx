import React, { useState, useRef, useEffect } from "react";
import { useSelector } from "react-redux";
import { Box, IconButton, Paper, Typography, TextField, Avatar, Fab, Chip, CircularProgress } from "@mui/material";
import { Chat, Close, Send, SmartToy } from "@mui/icons-material";
import api from "../../api/axiosConfig";

const quickReplies = [
  "Đơn hàng của tôi",
  "Giỏ hàng",
  "Chính sách hoàn tiền",
  "Liên hệ hỗ trợ",
];

const getBotResponse = async (message, user) => {
  const lower = message.toLowerCase();
  if (lower.includes("đơn hàng") || lower.includes("order")) {
    try {
      const res = await api.get("/api/orders/user");
      const orders = res.data?.slice(0, 3) || [];
      if (orders.length === 0) return "Bạn chưa có đơn hàng nào. Hãy bắt đầu mua sắm ngay!";
      return `Bạn có ${orders.length} đơn hàng gần nhất:\n${orders.map((o) => `• #${o.id} - ${o.orderStatus} - ${(o.totalPrice || 0).toLocaleString("vi")}đ`).join("\n")}`;
    } catch {
      return "Không thể tải thông tin đơn hàng. Vui lòng đăng nhập hoặc thử lại.";
    }
  }
  if (lower.includes("giỏ hàng") || lower.includes("cart")) {
    try {
      const res = await api.get("/api/cart");
      const cart = res.data;
      const count = cart?.cartItems?.length || 0;
      if (count === 0) return "Giỏ hàng của bạn đang trống. Hãy thêm sản phẩm!";
      return `Giỏ hàng có ${count} sản phẩm, tổng: ${(cart.totalSellingPrice || 0).toLocaleString("vi")}đ`;
    } catch {
      return "Không thể tải giỏ hàng. Vui lòng đăng nhập.";
    }
  }
  if (lower.includes("hoàn tiền") || lower.includes("refund")) {
    return "Chính sách hoàn tiền: Trong vòng 7 ngày kể từ ngày nhận hàng, nếu sản phẩm lỗi hoặc không đúng mô tả. Liên hệ: support@dailyzone.vn";
  }
  if (lower.includes("liên hệ") || lower.includes("hỗ trợ") || lower.includes("support")) {
    return "Bạn có thể liên hệ với chúng tôi qua:\n📞 Hotline: 1800 6996\n📧 Email: support@dailyzone.vn\n🕐 Giờ hỗ trợ: 8:00 - 22:00";
  }
  if (lower.includes("vận chuyển") || lower.includes("giao hàng") || lower.includes("ship")) {
    return "🚚 Thông tin vận chuyển:\n• Miễn phí ship đơn hàng từ 500.000đ\n• Giao hàng 2-5 ngày làm việc\n• Giao hàng nhanh 24h (có phụ phí)";
  }
  if (lower.includes("xin chào") || lower.includes("hello") || lower.includes("hi")) {
    return `Xin chào${user?.fullName ? " " + user.fullName : ""}! 👋 Tôi là trợ lý DailyZone. Tôi có thể giúp bạn:\n• Kiểm tra đơn hàng\n• Xem giỏ hàng\n• Hỗ trợ mua sắm\nBạn cần hỗ trợ gì?`;
  }
  return "Xin lỗi, tôi chưa hiểu câu hỏi của bạn. Bạn có thể hỏi về: đơn hàng, giỏ hàng, vận chuyển, hoàn tiền hoặc gõ 'liên hệ' để kết nối với nhân viên hỗ trợ. 😊";
};

const Chatbot = () => {
  const { user } = useSelector((state) => state.auth);
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { from: "bot", text: `Xin chào${user?.fullName ? " " + user.fullName : ""}! 👋 Tôi là trợ lý DailyZone. Tôi có thể giúp gì cho bạn?`, time: new Date() },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (open) messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  const sendMessage = async (text) => {
    const msg = text || input.trim();
    if (!msg) return;
    setInput("");
    setMessages((prev) => [...prev, { from: "user", text: msg, time: new Date() }]);
    setLoading(true);
    const response = await getBotResponse(msg, user);
    setTimeout(() => {
      setMessages((prev) => [...prev, { from: "bot", text: response, time: new Date() }]);
      setLoading(false);
    }, 600);
  };

  return (
    <>
      {/* Chat Window */}
      {open && (
        <Paper elevation={8} sx={{
          position: "fixed", bottom: 96, right: 24, width: { xs: "calc(100vw - 48px)", sm: 360 },
          height: 480, borderRadius: 3, overflow: "hidden", display: "flex", flexDirection: "column", zIndex: 1300,
          animation: "slideUp 0.3s ease",
        }}>
          {/* Header */}
          <Box sx={{ bgcolor: "primary.main", background: "linear-gradient(135deg, #E53935, #FF7043)", p: 2, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <Avatar sx={{ bgcolor: "rgba(255,255,255,0.2)", width: 36, height: 36 }}>
                <SmartToy sx={{ fontSize: 20, color: "white" }} />
              </Avatar>
              <Box>
                <Typography variant="subtitle2" fontWeight={700} color="white">DailyZone Bot</Typography>
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                  <Box sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: "#4caf50" }} />
                  <Typography variant="caption" color="rgba(255,255,255,0.8)">Trực tuyến</Typography>
                </Box>
              </Box>
            </Box>
            <IconButton size="small" onClick={() => setOpen(false)} sx={{ color: "white" }}>
              <Close fontSize="small" />
            </IconButton>
          </Box>

          {/* Messages */}
          <Box sx={{ flex: 1, overflowY: "auto", p: 2, bgcolor: "#fafafa", display: "flex", flexDirection: "column", gap: 1.5 }}>
            {messages.map((msg, i) => (
              <Box key={i} sx={{ display: "flex", justifyContent: msg.from === "user" ? "flex-end" : "flex-start", gap: 1 }}>
                {msg.from === "bot" && (
                  <Avatar sx={{ width: 28, height: 28, bgcolor: "primary.main", alignSelf: "flex-end" }}>
                    <SmartToy sx={{ fontSize: 16 }} />
                  </Avatar>
                )}
                <Box sx={{
                  maxWidth: "75%", px: 2, py: 1, borderRadius: msg.from === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                  bgcolor: msg.from === "user" ? "primary.main" : "white",
                  color: msg.from === "user" ? "white" : "text.primary",
                  boxShadow: "0 1px 4px rgba(0,0,0,0.1)",
                  whiteSpace: "pre-line",
                }}>
                  <Typography variant="body2" sx={{ lineHeight: 1.6, fontSize: 13 }}>{msg.text}</Typography>
                </Box>
              </Box>
            ))}
            {loading && (
              <Box sx={{ display: "flex", gap: 1 }}>
                <Avatar sx={{ width: 28, height: 28, bgcolor: "primary.main" }}>
                  <SmartToy sx={{ fontSize: 16 }} />
                </Avatar>
                <Box sx={{ px: 2, py: 1, borderRadius: "18px 18px 18px 4px", bgcolor: "white", boxShadow: "0 1px 4px rgba(0,0,0,0.1)" }}>
                  <CircularProgress size={14} color="primary" />
                </Box>
              </Box>
            )}
            <div ref={messagesEndRef} />
          </Box>

          {/* Quick Replies */}
          <Box sx={{ px: 2, py: 1, bgcolor: "white", display: "flex", gap: 0.5, flexWrap: "wrap" }}>
            {quickReplies.map((qr) => (
              <Chip key={qr} label={qr} size="small" variant="outlined" color="primary"
                onClick={() => sendMessage(qr)} sx={{ cursor: "pointer", fontSize: 11, "&:hover": { bgcolor: "primary.light", color: "white" } }} />
            ))}
          </Box>

          {/* Input */}
          <Box sx={{ p: 1.5, bgcolor: "white", borderTop: "1px solid", borderColor: "divider", display: "flex", gap: 1, alignItems: "center" }}>
            <TextField
              fullWidth size="small" placeholder="Nhập tin nhắn..." value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && sendMessage()}
              sx={{ "& .MuiOutlinedInput-root": { borderRadius: "50px" } }}
            />
            <IconButton color="primary" onClick={() => sendMessage()} disabled={!input.trim() || loading}
              sx={{ bgcolor: "primary.main", color: "white", "&:hover": { bgcolor: "primary.dark" }, "&:disabled": { bgcolor: "grey.300" }, width: 36, height: 36 }}>
              <Send sx={{ fontSize: 18 }} />
            </IconButton>
          </Box>
        </Paper>
      )}

      {/* FAB Button */}
      <Fab
        color="primary"
        onClick={() => setOpen((prev) => !prev)}
        sx={{
          position: "fixed", bottom: 24, right: 24, zIndex: 1300,
          background: "linear-gradient(135deg, #E53935, #FF7043)",
          boxShadow: "0 4px 20px rgba(229,57,53,0.4)",
          "&:hover": { transform: "scale(1.1)", boxShadow: "0 6px 25px rgba(229,57,53,0.5)" },
          transition: "all 0.2s",
        }}
      >
        {open ? <Close /> : <Chat />}
      </Fab>
    </>
  );
};

export default Chatbot;
