import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/api";

// --- Add Unit ---
export const addUnit = createAsyncThunk(
  "units/addUnit",
  async (unitData, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.user?.token;
      const { data } = await api.post("/units", unitData, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

// --- Update Unit ---
export const updateUnitById = createAsyncThunk(
  "units/updateUnit",
  async ({ id, data }, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.user?.token;
      const response = await api.put(`/units/${id}`, data, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

// --- Assign Lecturer ---
export const assignLecturer = createAsyncThunk(
  "units/assignLecturer",
  async ({ unitId, lecturerId }, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.user?.token;
      const response = await api.put(
        `/units/${unitId}/assignLecturer`,
        { lecturerId },
        { headers: token ? { Authorization: `Bearer ${token}` } : {} }
      );
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

// --- Fetch Units (all or by course) ---
export const fetchUnits = createAsyncThunk(
  "units/fetchUnits",
  async (courseId = null, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.user?.token;
      let url = "/units";
      
      if (courseId) url += `?course=${courseId}`;
      const { data } = await api.get(url, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

// --- Delete Unit ---
export const deleteUnit = createAsyncThunk(
  "units/deleteUnit",
  async (id, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.user?.token;
      await api.delete(`/units/${id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);
//fetch student's registered units
export const fetchMyRegistrations = createAsyncThunk(
  "unitregistration/my",
  async ({ semester, academicYear }, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.user?.token;

      const { data } = await api.get(
        `/unitregistrations/my?semester=${semester}&academicYear=${academicYear}`,
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        }
      );

      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

//register units
export const registerUnits = createAsyncThunk(
  "unitregistration/register-units",
  async ({ unitIds, semester, academicYear }, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.user?.token;

      const { data } = await api.put(
        "/students/register-units",
        { unitIds, semester, academicYear },
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        }
      );

      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const fetchFailedUnits = createAsyncThunk(
  "units/fetchFailed",
  async (_, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.user?.token;
      const { data } = await api.get("/results/failed", {
        headers: { Authorization: `Bearer ${token}` },
      });
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);
export const bulkUploadUnits = createAsyncThunk(
  "units/bulkUpload",
  async (formData, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.user?.token;

      const { data } = await api.post(
        "/units/bulk", formData ,
        {
          headers:  { ...(token ? { Authorization: `Bearer ${token}` } : {})}

        }
      );

      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

// --- Slice ---
const unitsSlice = createSlice({
  name: "units",
  initialState: { list: [], registrations: [], failedUnits: [], loading: false, error: null },
  reducers: {
    clearUnits: (state) => {
      state.list = [];
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Units
      .addCase(fetchUnits.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUnits.fulfilled, (state, action) => {
        state.loading = false;
        state.list =  Array.isArray(action.payload) ? action.payload : [];;
      })
      .addCase(fetchUnits.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Add Unit
      .addCase(addUnit.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addUnit.fulfilled, (state, action) => {
        state.loading = false;
        state.list.push(action.payload);
      })
      .addCase(addUnit.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update Unit
      .addCase(updateUnitById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateUnitById.fulfilled, (state, action) => {
        state.loading = false;
        state.list = state.list.map((u) =>
          u._id === action.payload._id ? action.payload : u
        );
      })
      .addCase(updateUnitById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Assign Lecturer
      .addCase(assignLecturer.fulfilled, (state, action) => {
        state.list = state.list.map((u) =>
          u._id === action.payload.unit._id ? action.payload.unit : u
        );
      })
      .addCase(assignLecturer.rejected, (state, action) => {
        state.error = action.payload;
      })
      // Delete Unit
      .addCase(deleteUnit.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteUnit.fulfilled, (state, action) => {
        state.loading = false;
        state.list = state.list.filter((u) => u._id !== action.payload);
      })
      .addCase(deleteUnit.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // --- Fetch Registrations ---
      .addCase(fetchMyRegistrations.fulfilled, (state, action) => {
        state.registrations = Array.isArray(action.payload)
        ? action.payload
        : [];
      })

      // --- Register Units ---
      .addCase(registerUnits.pending, (state) => {
        state.loading = true;
      })
      .addCase(registerUnits.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(registerUnits.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchFailedUnits.fulfilled, (state, action) => {
        state.failedUnits = action.payload;
      })
      .addCase(bulkUploadUnits.fulfilled, (state, action) => {
        state.list = [...state.list, ...action.payload];
      });
      
  },
});

export const { clearUnits } = unitsSlice.actions;
export default unitsSlice.reducer;