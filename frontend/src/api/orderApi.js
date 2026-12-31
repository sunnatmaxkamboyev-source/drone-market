import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const API = axios.create({
  baseURL: `${API_BASE_URL}/orders`,
});

// ADMIN TOKEN
const getAdminConfig = () => {
  const token = sessionStorage.getItem("adminToken");

  if (!token) {
    throw new Error("Admin tizimiga qayta kiring.");
  }

  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

// CUSTOMER TOKEN
const getCustomerConfig = () => {
  const token = sessionStorage.getItem("customerToken");

  if (!token) {
    throw new Error("Tizimga qayta kiring.");
  }

  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

// BUYURTMA YARATISH
export const createOrder = async (orderData) => {
  const token = sessionStorage.getItem("customerToken");

  const config = token
    ? {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    : {};

  const response = await API.post("/", orderData, config);

  return response.data;
};

// MIJOZNING BUYURTMALARI
export const getMyOrders = async (params = {}) => {
  const response = await API.get("/my-orders", {
    ...getCustomerConfig(),
    params,
  });

  return response.data;
};

// MIJOZ BUYURTMASINI BEKOR QILISH
export const cancelMyOrder = async (id) => {
  const response = await API.patch(
    `/my-orders/${id}/cancel`,
    {},
    getCustomerConfig()
  );

  return response.data;
};

// MIJOZ BUYURTMASINI TARIXDAN YASHIRISH
export const hideMyOrder = async (id) => {
  const response = await API.patch(
    `/my-orders/${id}/hide`,
    {},
    getCustomerConfig()
  );

  return response.data;
};

// ADMIN BARCHA BUYURTMALARI
export const getAllOrders = async (params = {}) => {
  const response = await API.get("/", {
    ...getAdminConfig(),
    params,
  });

  return response.data;
};

// ADMIN BITTA BUYURTMANI OLISHI
export const getOrderById = async (id) => {
  const response = await API.get(
    `/${id}`,
    getAdminConfig()
  );

  return response.data;
};

// ADMIN BUYURTMA STATUSINI O'ZGARTIRISH
export const updateOrderStatus = async (id, status) => {
  const response = await API.patch(
    `/${id}/status`,
    { status },
    getAdminConfig()
  );

  return response.data;
};

export default API;