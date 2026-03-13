import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true, // Important for cookies (if used)
});

// Response interceptor for global error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle specific error codes if needed (e.g., 401 Unauthorized)
    if (error.response?.status === 401) {
      // Optional: Dispatch logout action or redirect to login
      // console.warn("Unauthorized access");
    }
    return Promise.reject(error);
  }
);

export default api;
