import { configureStore, combineReducers } from "@reduxjs/toolkit";
import { persistStore, persistReducer } from "redux-persist";
import storage from "redux-persist/lib/storage";

import authReducer from "../features/auth/authSlice";
import userReducer from "../features/users/userSlice";
import courseReducer from "../features/courses/courseSlice";
import unitReducer from "../features/units/unitSlice";

const persistConfig = {
  key: "root",
  storage,
  whitelist: ["auth"], // persist only auth
};

const rootReducer = combineReducers({
  auth: authReducer,
  users: userReducer,
  courses: courseReducer,
  units: unitReducer,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false, // REQUIRED for redux-persist
    }),
});

export const persistor = persistStore(store);
