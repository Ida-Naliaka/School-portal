import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/api";

// --- Add User ---
export const addUser = createAsyncThunk(
  "users/addUser",
  async ({ role, userData }, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.user?.token;
      const endpoint = `/auth/register/${role}`;
      const { data } = await api.post(endpoint, userData, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

// --- Update User ---
export const updateUserById = createAsyncThunk(
  "users/updateUser",
  async ({ id, role, userData }, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.user?.token;
      const { data } = await api.put(
        `/users/${id}`,
        { ...userData, role },
        { headers: token ? { Authorization: `Bearer ${token}` } : {} }
      );
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

// --- Get Users by role ---
export const fetchUsers = createAsyncThunk(
  "users/fetchUsers",
  async (role, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.user?.token;
      const { data } = await api.get(`/users?role=${role}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

// --- Delete User ---
export const deleteUser = createAsyncThunk(
  "users/deleteUser",
  async ({ id, role }, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.user?.token;
      await api.delete(`/users/${id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        data: { role },
      });
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

const usersSlice = createSlice({
  name: "users",
  initialState: { list: [], loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch Users
      .addCase(fetchUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Add User
      .addCase(addUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addUser.fulfilled, (state, action) => {
        state.loading = false;
        state.list.push(action.payload);
      })
      .addCase(addUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Update User
      .addCase(updateUserById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateUserById.fulfilled, (state, action) => {
        state.loading = false;
        state.list = state.list.map((u) =>
          u._id === action.payload._id ? action.payload : u
        );
      })
      .addCase(updateUserById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Delete User
      .addCase(deleteUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteUser.fulfilled, (state, action) => {
        state.loading = false;
        state.list = state.list.filter((u) => u._id !== action.payload);
      })
      .addCase(deleteUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default usersSlice.reducer;