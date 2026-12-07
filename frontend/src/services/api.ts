
import axios from "axios";

const api = axios.create({
  baseURL: "https://appointee-production.up.railway.app/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Automatically attach the user's authentication token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("appointeeToken");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;
