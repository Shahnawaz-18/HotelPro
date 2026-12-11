import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8001",

  headers: {
    "Content-Type": "application/json",
  },

  timeout: 60000,
});

// Attach JWT token.

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },

  (error) => Promise.reject(error),
);

// Handle expired or invalid JWT.

api.interceptors.response.use(
  (response) => response,

  (error) => {
    const requestURL = error.config?.url || "";

    const isAuthRequest = /\/(login|signup)\/?$/i.test(requestURL);

    if (error.response?.status === 401 && !isAuthRequest) {
      localStorage.removeItem("token");

      localStorage.removeItem("user");

      if (window.location.pathname !== "/login") {
        window.location.replace("/login");
      }
    }

    return Promise.reject(error);
  },
);

export default api;
