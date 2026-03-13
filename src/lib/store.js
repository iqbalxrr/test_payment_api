import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./features/authSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
  },
  // Middleware can be customized here if needed
  devTools: process.env.NODE_ENV !== "production",
});
