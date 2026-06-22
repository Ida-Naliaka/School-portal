import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/api";

// --- Add Course ---
export const addCourse = createAsyncThunk(
  "courses/addCourse",
  async (courseData, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.user?.token;      
      const { data } = await api.post("/courses", courseData, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

// --- Update Course ---
export const updateCourseById = createAsyncThunk(
  "courses/updateCourse",
  async ({ id, courseData }, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.user?.token;
      const { data } = await api.put(`/courses/${id}`, courseData, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

// --- Get All Courses ---
export const fetchCourses = createAsyncThunk(
  "courses/fetchCourses",
  async (_, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.user?.token;
      const { data } = await api.get("/courses", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);
// --- Get One Course ---
export const fetchCourse = createAsyncThunk(
  "courses/fetchCourseById",
  async (_, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.user?.token;
      const { data } = await api.get("/courses/:id", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

// --- Delete Course ---
export const deleteCourse = createAsyncThunk(
  "courses/deleteCourse",
  async (id, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.user?.token;
      await api.delete(`/courses/${id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

const coursesSlice = createSlice({
  name: "courses",
  initialState: { list: [], loading: false, error: null },
  reducers: {
    clearCourseError: (state) => {
    state.error = null;
  },
},
  extraReducers: (builder) => {
    builder
      // Fetch Courses
      .addCase(fetchCourses.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCourses.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchCourses.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Course
      .addCase(fetchCourse.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCourse.fulfilled, (state, action) => {
        state.loading = false;
      })
      .addCase(fetchCourse.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Add Course
      .addCase(addCourse.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addCourse.fulfilled, (state, action) => {
        state.loading = false;
        state.list.push(action.payload);
      })
      .addCase(addCourse.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update Course
      .addCase(updateCourseById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateCourseById.fulfilled, (state, action) => {
        state.loading = false;
        state.list = state.list.map((c) =>
          c._id === action.payload._id ? action.payload : c
        );
      })
      .addCase(updateCourseById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Delete Course
      .addCase(deleteCourse.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteCourse.fulfilled, (state, action) => {
        state.loading = false;
        state.list = state.list.filter((c) => c._id !== action.payload);
      })
      .addCase(deleteCourse.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});
export const { clearCourseError } = coursesSlice.actions;
export default coursesSlice.reducer;