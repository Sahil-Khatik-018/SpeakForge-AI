import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("speakforge_token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || "";

    if (status === 401 && !url.startsWith("/auth/")) {
      localStorage.removeItem("speakforge_token");
      localStorage.removeItem("speakforge_user");
      window.dispatchEvent(new Event("speakforge:unauthorized"));
    }

    if (
      status === 403 &&
      error.response?.data?.code === "CONSENT_REQUIRED"
    ) {
      window.dispatchEvent(new Event("speakforge:consent-required"));
    }

    if (status === 403 && error.response?.data?.code === "ADULT_REQUIRED") {
      window.dispatchEvent(new Event("speakforge:adult-required"));
    }

    if (status === 403 && error.response?.data?.code === "ADMIN_CODE_REQUIRED") {
      window.dispatchEvent(new Event("speakforge:admin-code-required"));
    }

    return Promise.reject(error);
  }
);

export default api;
