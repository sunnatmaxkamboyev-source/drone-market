import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const API = axios.create({
  baseURL: `${API_BASE_URL}/categories`,
});

// Admin tokenini avtomatik yuborish
API.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("adminToken");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Faol kategoriyalar
export const getCategories = async () => {
  const response = await API.get("/");
  return response.data;
};

// Admin uchun barcha kategoriyalar
export const getAdminCategories = async () => {
  const response = await API.get("/admin/all");
  return response.data;
};

// Yangi kategoriya yaratish
export const createCategory = async (data) => {
  const response = await API.post("/admin", data);
  return response.data;
};

// Kategoriyani yangilash
export const updateCategory = async (id, data) => {
  const response = await API.put(`/admin/${id}`, data);
  return response.data;
};

// Kategoriya holatini o'zgartirish
export const toggleCategoryStatus = async (id) => {
  const response = await API.patch(`/admin/${id}/status`);
  return response.data;
};

// Kategoriyani o'chirish
export const deleteCategory = async (id) => {
  const response = await API.delete(`/admin/${id}`);
  return response.data;
};