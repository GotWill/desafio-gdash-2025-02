import axios from "axios";

export const protectedApi = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL,
});

export const publicApi = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL,
});

protectedApi.interceptors.request.use((request) => {
  const token = localStorage.getItem("accessToken");

  if (token) {
    request.headers.Authorization = `Bearer ${token}`;
    return request;
  }
});
