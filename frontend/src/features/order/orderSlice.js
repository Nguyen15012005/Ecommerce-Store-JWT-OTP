import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { orderApi } from "../../api/orderApi";
import { toast } from "react-toastify";

export const placeOrderThunk = createAsyncThunk("order/place", async (data, { rejectWithValue }) => {
  try {
    const res = await orderApi.placeOrder(data);
    toast.success("Đặt hàng thành công!");
    return res.data;
  } catch (err) {
    toast.error(err.response?.data?.message || "Đặt hàng thất bại");
    return rejectWithValue(err.response?.data);
  }
});

export const fetchMyOrdersThunk = createAsyncThunk("order/fetchMy", async (params, { rejectWithValue }) => {
  try {
    const res = await orderApi.getMyOrders(params);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

export const fetchOrderDetailThunk = createAsyncThunk("order/fetchDetail", async (id, { rejectWithValue }) => {
  try {
    const res = await orderApi.getOrderById(id);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

export const cancelOrderThunk = createAsyncThunk("order/cancel", async (id, { dispatch, rejectWithValue }) => {
  try {
    await orderApi.cancelOrder(id);
    toast.success("Hủy đơn hàng thành công");
    dispatch(fetchMyOrdersThunk());
    return id;
  } catch (err) {
    toast.error(err.response?.data?.message || "Hủy đơn hàng thất bại");
    return rejectWithValue(err.response?.data);
  }
});

const orderSlice = createSlice({
  name: "order",
  initialState: {
    orders: [],
    currentOrder: null,
    placedOrder: null,
    loading: false,
    placing: false,
    error: null,
  },
  reducers: {
    clearPlacedOrder(state) { state.placedOrder = null; },
    clearCurrentOrder(state) { state.currentOrder = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(placeOrderThunk.pending, (state) => { state.placing = true; })
      .addCase(placeOrderThunk.fulfilled, (state, action) => {
        state.placing = false;
        state.placedOrder = action.payload;
      })
      .addCase(placeOrderThunk.rejected, (state) => { state.placing = false; })
      .addCase(fetchMyOrdersThunk.pending, (state) => { state.loading = true; })
      .addCase(fetchMyOrdersThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload;
      })
      .addCase(fetchMyOrdersThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchOrderDetailThunk.pending, (state) => { state.loading = true; })
      .addCase(fetchOrderDetailThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.currentOrder = action.payload;
      })
      .addCase(fetchOrderDetailThunk.rejected, (state) => { state.loading = false; });
  },
});

export const { clearPlacedOrder, clearCurrentOrder } = orderSlice.actions;
export default orderSlice.reducer;
