import axios from "axios";

const configuredApiUrl = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).trim().replace(/\/+$/, "");
const apiBaseUrl = /\/api$/i.test(configuredApiUrl)
  ? configuredApiUrl
  : `${configuredApiUrl}/api`;

const API = axios.create({
  baseURL: apiBaseUrl,
  headers: {
    "Content-Type": "application/json"
  }
});

// Automatically attach JWT to API requests
API.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default API;