
import axios from "axios";

const API_URL = import.meta.env.DEV
  ? "http://localhost:5000/api"
  : "https://appointee-production.up.railway.app/api";

const api = axios.create({
  baseURL: API_URL,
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
