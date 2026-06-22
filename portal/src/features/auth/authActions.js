import { createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/api";

// --- Login ---
export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const { data } = await api.post("/auth/login", { email, password });
     console.log("USER:", data);
      
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

// --- Register Student ---
export const registerStudent = createAsyncThunk(
  "auth/register/student",
  async (studentData, { rejectWithValue }) => {
    try {
      const { data } = await api.post("/auth/register/student", studentData);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

// --- Verify User ---
export const verifyUser = createAsyncThunk(
  "auth/verifyUser",
  async (confirmationCode, { rejectWithValue }) => {
    try {
      console.log(confirmationCode);
      
      const { data } = await api.get(`/auth/verify/${confirmationCode}`);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

// --- Register Admin ---
export const registerAdmin = createAsyncThunk(
  "auth/register/admin",
  async (adminData, { rejectWithValue }) => {
    try {
      const { data } = await api.post("/auth/register/admin", adminData);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);
// --- Register Lecturer ---
export const registerLecturer = createAsyncThunk(
  "auth/register/lecturer",
  async (adminData, { rejectWithValue }) => {
    try {
      const { data } = await api.post("/auth/register/lecturer", adminData);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);