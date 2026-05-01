import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { cartApi } from "../../api/cartApi";
import { toast } from "react-toastify";

export const fetchCartThunk = createAsyncThunk("cart/fetch", async (_, { rejectWithValue }) => {
  try {
    const res = await cartApi.getCart();
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || "Lỗi tải giỏ hàng");
  }
});

export const addToCartThunk = createAsyncThunk("cart/addItem", async (data, { rejectWithValue, dispatch }) => {
  try {
    const res = await cartApi.addToCart(data);
    dispatch(fetchCartThunk());
    toast.success("Đã thêm vào giỏ hàng!");
    return res.data;
  } catch (err) {
    toast.error(err.response?.data?.message || "Thêm vào giỏ thất bại");
    return rejectWithValue(err.response?.data);
  }
});

export const updateCartItemThunk = createAsyncThunk("cart/updateItem", async ({ cartItemId, quantity }, { dispatch }) => {
  try {
    await cartApi.updateCartItem(cartItemId, { quantity });
    dispatch(fetchCartThunk());
  } catch (err) {
    toast.error("Cập nhật số lượng thất bại");
  }
});

export const removeCartItemThunk = createAsyncThunk("cart/removeItem", async (cartItemId, { dispatch }) => {
  try {
    await cartApi.removeCartItem(cartItemId);
    dispatch(fetchCartThunk());
    toast.success("Đã xóa sản phẩm khỏi giỏ");
  } catch (err) {
    toast.error("Xóa sản phẩm thất bại");
  }
});

export const applyCouponThunk = createAsyncThunk("cart/applyCoupon", async (couponCode, { rejectWithValue }) => {
  try {
    const res = await cartApi.applyCoupon(couponCode);
    toast.success("Áp dụng mã giảm giá thành công!");
    return res.data;
  } catch (err) {
    toast.error(err.response?.data?.message || "Mã giảm giá không hợp lệ");
    return rejectWithValue(err.response?.data);
  }
});

const cartSlice = createSlice({
  name: "cart",
  initialState: {
    cart: null,
    loading: false,
    error: null,
    couponLoading: false,
  },
  reducers: {
    clearCartState(state) {
      state.cart = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCartThunk.pending, (state) => { state.loading = true; })
      .addCase(fetchCartThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.cart = action.payload;
      })
      .addCase(fetchCartThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(applyCouponThunk.pending, (state) => { state.couponLoading = true; })
      .addCase(applyCouponThunk.fulfilled, (state, action) => {
        state.couponLoading = false;
        state.cart = action.payload;
      })
      .addCase(applyCouponThunk.rejected, (state) => { state.couponLoading = false; });
  },
});

export const { clearCartState } = cartSlice.actions;
export const selectCart = (state) => state.cart.cart;
export const selectCartItemCount = (state) => {
  const cart = state.cart.cart;
  if (!cart?.cartItems) return 0;
  return cart.cartItems.reduce((sum, item) => sum + item.quantity, 0);
};
export const selectCartTotal = (state) => state.cart.cart?.totalSellingPrice || 0;
export default cartSlice.reducer;
