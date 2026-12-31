import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import axios from "axios";

// Admin Context
const AdminContext = createContext(null);

// Backend API
const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const API = axios.create({
  baseURL: API_BASE_URL,
});

// Har bir so'rovga JWT token qo'shish
API.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("adminToken");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Admin Provider
export function AdminProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Admin profilini olish
  const fetchAdminProfile = async () => {
    try {
      const response = await API.get("/admin/profile");

      const adminData =
        response.data.admin ||
        response.data.profile ||
        response.data;

      setAdmin(adminData);
      return adminData;
    } catch (error) {
      sessionStorage.removeItem("adminToken");
      setAdmin(null);
      throw error;
    }
  };

  // Login
  const login = async (email, password) => {
    const response = await API.post("/admin/login", {
      email,
      password,
    });

    const { token, admin: adminData } = response.data;

    sessionStorage.setItem("adminToken", token);
    setAdmin(adminData);

    return adminData;
  };

  // Logout
  const logout = () => {
    sessionStorage.removeItem("adminToken");
    setAdmin(null);
  };

  // Sahifa ochilganda mavjud tokenni tekshirish
  useEffect(() => {
    const checkAdmin = async () => {
      const token = sessionStorage.getItem("adminToken");

      if (token) {
        try {
          await fetchAdminProfile();
        } catch (error) {
          console.error(
            "Admin profilini olishda xatolik:",
            error.response?.data?.message || error.message
          );
        }
      }

      setIsLoading(false);
    };

    checkAdmin();
  }, []);

  const value = {
    admin,
    isLoading,
    isAuthenticated: Boolean(admin),
    login,
    logout,
    fetchAdminProfile,
  };

  return (
    <AdminContext.Provider value={value}>
      {children}
    </AdminContext.Provider>
  );
}

// Contextdan foydalanish uchun custom hook
export function useAdmin() {
  const context = useContext(AdminContext);

  if (!context) {
    throw new Error(
      "useAdmin faqat AdminProvider ichida ishlatilishi mumkin."
    );
  }

  return context;
}