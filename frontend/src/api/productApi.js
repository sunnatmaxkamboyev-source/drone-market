import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const API = axios.create({
  baseURL: `${API_BASE_URL}/products`,
});

// Admin tokenini avtomatik yuborish
API.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("adminToken");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Barcha mahsulotlar
export const getProducts = async () => {
  const response = await API.get("/");
  return response.data;
};

// Tanlangan mahsulotlar
export const getFeaturedProducts = async () => {
  const response = await API.get("/featured");
  return response.data;
};

// Bitta mahsulot
export const getProductById = async (id) => {
  const response = await API.get(`/${id}`);
  return response.data;
};

// Admin uchun barcha mahsulotlar
export const getAdminProducts = async () => {
  const response = await API.get("/admin/all");
  return response.data;
};

// Mahsulot yaratish
export const createProduct = async (data) => {
  const response = await API.post("/admin", data);
  return response.data;
};

// Mahsulotni yangilash
export const updateProduct = async (id, data) => {
  const response = await API.put(`/admin/${id}`, data);
  return response.data;
};

// Mahsulot holatini o'zgartirish
export const toggleProductStatus = async (id) => {
  const response = await API.patch(`/admin/${id}/status`);
  return response.data;
};

// Mahsulotni o'chirish
export const deleteProduct = async (id) => {
  const response = await API.delete(`/admin/${id}`);
  return response.data;
};

// Mahsulot rasmini yuklash
export const uploadProductImage = async (file) => {
  const formData = new FormData();

  formData.append("image", file);

  const token = sessionStorage.getItem("adminToken");

  const response = await axios.post(
    `${API_BASE_URL}/uploads/product-image`,
    formData,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};