import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { wishlistApi } from "../../api/sellerApi";
import { toast } from "react-toastify";

export const fetchWishlistThunk = createAsyncThunk("wishlist/fetch", async (_, { rejectWithValue }) => {
  try {
    const res = await wishlistApi.getWishlist();
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

export const addToWishlistThunk = createAsyncThunk("wishlist/add", async (productId, { dispatch, rejectWithValue }) => {
  try {
    await wishlistApi.addToWishlist(productId);
    toast.success("Đã thêm vào yêu thích!");
    dispatch(fetchWishlistThunk());
  } catch (err) {
    toast.error("Thêm vào yêu thích thất bại");
    return rejectWithValue(err.response?.data);
  }
});

export const removeFromWishlistThunk = createAsyncThunk("wishlist/remove", async (productId, { dispatch }) => {
  try {
    await wishlistApi.removeFromWishlist(productId);
    toast.success("Đã xóa khỏi yêu thích");
    dispatch(fetchWishlistThunk());
  } catch (err) {
    toast.error("Xóa khỏi yêu thích thất bại");
  }
});

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState: {
    items: [],
    loading: false,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchWishlistThunk.pending, (state) => { state.loading = true; })
      .addCase(fetchWishlistThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload?.wishlistItems || action.payload || [];
      })
      .addCase(fetchWishlistThunk.rejected, (state) => { state.loading = false; });
  },
});

export const selectWishlistIds = (state) =>
  state.wishlist.items.map((item) => item.product?.id || item.productId);

export default wishlistSlice.reducer;
