import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const API = axios.create({
  baseURL: API_BASE_URL,
});

// Admin tokenini avtomatik yuborish
API.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("adminToken");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Dashboard statistikasi
export const getDashboardStats = async () => {
  const response = await API.get("/admin/dashboard");
  return response.data;
};

// Admin profilini olish
export const getAdminProfile = async () => {
  const response = await API.get("/admin/profile");
  return response.data;
};

// Admin profilini yangilash
export const updateAdminProfile = async (profileData) => {
  const response = await API.put("/admin/profile", profileData);
  return response.data;
};

// Admin parolini o'zgartirish
export const changeAdminPassword = async (passwordData) => {
  const response = await API.put(
    "/admin/change-password",
    passwordData
  );

  return response.data;
};

export default API;