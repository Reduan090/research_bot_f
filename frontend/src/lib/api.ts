import axios, { AxiosHeaders, type InternalAxiosRequestConfig } from "axios";

const api = axios.create({
  // Use Vite dev proxy in development (see vite.config.ts)
  // and same-origin in production.
  baseURL: "",
});

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem("access_token");
  const headers = AxiosHeaders.from(config.headers ?? new AxiosHeaders());

  if (token) headers.set("Authorization", `Bearer ${token}`);

  // Let the browser set the correct boundary for multipart/form-data.
  if (typeof FormData !== "undefined" && config.data instanceof FormData) {
    headers.delete("Content-Type");
  } else {
    if (!headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  }

  config.headers = headers;

  return config;
});

export default api;