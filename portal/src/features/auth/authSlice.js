import { createSlice } from "@reduxjs/toolkit";
import { loginUser, registerStudent, verifyUser, registerAdmin } from "./authActions";

// Restore user from localStorage
const getUserFromStorage = () => {
  try {
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  } catch {
    return null;
  }
};

const initialState = {
  user: getUserFromStorage(),
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      state.loading = false;
      state.error = null;
      localStorage.removeItem("user");
    },
  },
  extraReducers: (builder) => {
    // --- LOGIN ---
    builder.addCase(loginUser.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(loginUser.fulfilled, (state, action) => {
      state.loading = false;
      state.user = action.payload;
      localStorage.setItem("user", JSON.stringify(action.payload));
    });
    builder.addCase(loginUser.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    });

    // --- REGISTER STUDENT ---
    builder.addCase(registerStudent.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(registerStudent.fulfilled, (state, action) => {
      state.loading = false;
      //state.user = action.payload; // Optional: remove if you don’t want auto-login
    });
    builder.addCase(registerStudent.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    });

    // --- VERIFY USER ---
    builder.addCase(verifyUser.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(verifyUser.fulfilled, (state, action) => {
      state.loading = false;
      //state.user = action.payload;
    });
    builder.addCase(verifyUser.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    });

    // --- REGISTER ADMIN ---
    builder.addCase(registerAdmin.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(registerAdmin.fulfilled, (state, action) => {
      state.loading = false;
    });
    builder.addCase(registerAdmin.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    });
  },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;
