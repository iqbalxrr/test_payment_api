import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../axios";

// Async Thunks
export const fetchMe = createAsyncThunk("auth/fetchMe", async (_, { rejectWithValue }) => {
  try {
    const response = await api.get("/auth/me");
    if (response.data.ok) {
        return response.data.user;
    }
    return rejectWithValue("Failed to fetch user");
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Failed to fetch user");
  }
});

export const login = createAsyncThunk("auth/login", async (credentials, { rejectWithValue }) => {
  try {
    const response = await api.post("/auth/signin", credentials);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Login failed");
  }
});

export const logout = createAsyncThunk("auth/logout", async (_, { rejectWithValue }) => {
  try {
    const response = await api.post("/auth/logout");
     if (response.status === 200 || response.data.ok) {
        return true;
     }
     return rejectWithValue("Logout failed");
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Logout failed");
  }
});

const initialState = {
  user: null,
  loading: true, // Initial loading state
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload;
      state.loading = false;
    },
    setLoading: (state, action) => {
        state.loading = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch Me
      .addCase(fetchMe.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMe.fulfilled, (state, action) => {
        state.user = action.payload;
        state.loading = false;
      })
      .addCase(fetchMe.rejected, (state, action) => {
        state.user = null;
        state.loading = false;
        state.error = action.payload;
      })
      // Login
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        // Assuming login response might return user info, or we need to fetchMe after
        // For now, let's assume we might need to fetchMe or data contains user
        // state.user = action.payload.user; 
        state.loading = false;
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Logout
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.loading = false;
      });
  },
});

export const { setUser, setLoading } = authSlice.actions;
export default authSlice.reducer;
