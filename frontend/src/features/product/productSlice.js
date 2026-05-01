import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { productApi } from "../../api/productApi";

export const fetchProductsThunk = createAsyncThunk(
  "product/fetchAll",
  async (params, { rejectWithValue }) => {
    try {
      const res = await productApi.getProducts(params);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Lỗi tải sản phẩm");
    }
  }
);

export const fetchProductDetailThunk = createAsyncThunk(
  "product/fetchDetail",
  async (id, { rejectWithValue }) => {
    try {
      const res = await productApi.getProductById(id);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Không tìm thấy sản phẩm");
    }
  }
);

export const fetchCategoriesThunk = createAsyncThunk(
  "product/fetchCategories",
  async (_, { rejectWithValue }) => {
    try {
      const res = await productApi.getCategories();
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message);
    }
  }
);

export const fetchFeaturedProductsThunk = createAsyncThunk(
  "product/fetchFeatured",
  async (_, { rejectWithValue }) => {
    try {
      const res = await productApi.getFeaturedProducts();
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message);
    }
  }
);

const productSlice = createSlice({
  name: "product",
  initialState: {
    products: [],
    totalPages: 0,
    totalElements: 0,
    currentProduct: null,
    featuredProducts: [],
    categories: [],
    filters: {
      category: "",
      minPrice: "",
      maxPrice: "",
      minRating: "",
      sort: "newest",
      page: 0,
      size: 12,
    },
    loading: false,
    detailLoading: false,
    error: null,
  },
  reducers: {
    setFilter(state, action) {
      state.filters = { ...state.filters, ...action.payload, page: 0 };
    },
    setPage(state, action) {
      state.filters.page = action.payload;
    },
    clearProduct(state) {
      state.currentProduct = null;
    },
    resetFilters(state) {
      state.filters = {
        category: "",
        minPrice: "",
        maxPrice: "",
        minRating: "",
        sort: "newest",
        page: 0,
        size: 12,
      };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProductsThunk.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchProductsThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.products = action.payload.content || action.payload;
        state.totalPages = action.payload.totalPages || 1;
        state.totalElements = action.payload.totalElements || 0;
      })
      .addCase(fetchProductsThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchProductDetailThunk.pending, (state) => { state.detailLoading = true; state.error = null; })
      .addCase(fetchProductDetailThunk.fulfilled, (state, action) => {
        state.detailLoading = false;
        state.currentProduct = action.payload;
      })
      .addCase(fetchProductDetailThunk.rejected, (state, action) => {
        state.detailLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchCategoriesThunk.fulfilled, (state, action) => {
        state.categories = action.payload;
      })
      .addCase(fetchFeaturedProductsThunk.fulfilled, (state, action) => {
        state.featuredProducts = action.payload;
      });
  },
});

export const { setFilter, setPage, clearProduct, resetFilters } = productSlice.actions;
export default productSlice.reducer;
