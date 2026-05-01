import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { authApi } from "../../api/authApi";
import { toast } from "react-toastify";

const savedUser = JSON.parse(localStorage.getItem("user") || "null");
const savedToken = localStorage.getItem("jwt") || null;

export const loginThunk = createAsyncThunk("auth/login", async (data, { rejectWithValue }) => {
  try {
    const res = await authApi.login(data);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || "Đăng nhập thất bại");
  }
});

export const registerThunk = createAsyncThunk("auth/register", async (data, { rejectWithValue }) => {
  try {
    const res = await authApi.register(data);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || "Đăng ký thất bại");
  }
});

export const fetchProfileThunk = createAsyncThunk("auth/fetchProfile", async (_, { rejectWithValue }) => {
  try {
    const res = await authApi.getProfile();
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || "Lỗi tải profile");
  }
});

export const updateProfileThunk = createAsyncThunk("auth/updateProfile", async (data, { rejectWithValue }) => {
  try {
    const res = await authApi.updateProfile(data);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || "Cập nhật thất bại");
  }
});

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: savedUser,
    token: savedToken,
    isAuthenticated: !!savedToken,
    loading: false,
    error: null,
  },
  reducers: {
    logout(state) {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      localStorage.removeItem("jwt");
      localStorage.removeItem("user");
      toast.info("Đã đăng xuất");
    },
    clearError(state) {
      state.error = null;
    },
    setCredentials(state, action) {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginThunk.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(loginThunk.fulfilled, (state, action) => {
        state.loading = false;
        const { jwt, role, ...rest } = action.payload;
        // Normalize role: strip "ROLE_" prefix so checks like role === "SELLER" work everywhere
        const normalizedRole = role?.replace(/^ROLE_/, "") || role;
        state.token = jwt;
        state.user = { ...rest, role: normalizedRole };
        state.isAuthenticated = true;
        localStorage.setItem("jwt", jwt);
        localStorage.setItem("user", JSON.stringify({ ...rest, role: normalizedRole }));
        toast.success("Đăng nhập thành công!");
      })
      .addCase(loginThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        toast.error(action.payload);
      })
      .addCase(registerThunk.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(registerThunk.fulfilled, (state) => {
        state.loading = false;
        toast.success("Đăng ký thành công! Vui lòng đăng nhập.");
      })
      .addCase(registerThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        toast.error(action.payload);
      })
      .addCase(fetchProfileThunk.fulfilled, (state, action) => {
        state.user = { ...state.user, ...action.payload };
        localStorage.setItem("user", JSON.stringify(state.user));
      })
      .addCase(updateProfileThunk.fulfilled, (state, action) => {
        state.user = { ...state.user, ...action.payload };
        localStorage.setItem("user", JSON.stringify(state.user));
        toast.success("Cập nhật thông tin thành công!");
      })
      .addCase(updateProfileThunk.rejected, (state, action) => {
        toast.error(action.payload);
      });
  },
});

export const { logout, clearError, setCredentials } = authSlice.actions;
export default authSlice.reducer;
