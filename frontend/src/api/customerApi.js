import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const API = axios.create({
  baseURL: `${API_BASE_URL}/customers`,
});

// CUSTOMER TOKEN
const getCustomerConfig = (token) => {
  const customerToken =
    token || sessionStorage.getItem("customerToken");

  if (!customerToken) {
    throw new Error("Tizimga qayta kiring.");
  }

  return {
    headers: {
      Authorization: `Bearer ${customerToken}`,
    },
  };
};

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

// CUSTOMER REGISTER
export const registerCustomer = async (data) => {
  const response = await API.post("/register", data);
  return response.data;
};

// CUSTOMER EMAIL VERIFICATION
export const verifyCustomerEmail = async (data) => {
  const response = await API.post("/verify-email", data);
  return response.data;
};

// CUSTOMER LOGIN
export const loginCustomer = async (data) => {
  const response = await API.post("/login", data);
  return response.data;
};

// CUSTOMER PROFILE
export const getCustomerProfile = async (token) => {
  const response = await API.get(
    "/me",
    getCustomerConfig(token)
  );

  return response.data;
};

// UPDATE CUSTOMER PROFILE
export const updateCustomerProfile = async (data, token) => {
  const response = await API.put(
    "/profile",
    data,
    getCustomerConfig(token)
  );

  return response.data;
};

// ADMIN: BARCHA MIJOZLAR
export const getAllCustomers = async (params = {}) => {
  const response = await API.get("/admin", {
    ...getAdminConfig(),
    params,
  });

  return response.data;
};

// ADMIN: BITTA MIJOZ
export const getCustomerById = async (id) => {
  const response = await API.get(
    `/admin/${id}`,
    getAdminConfig()
  );

  return response.data;
};

// ADMIN: MIJOZ STATUSINI O'ZGARTIRISH
export const updateCustomerStatus = async (id, isActive) => {
  const response = await API.patch(
    `/admin/${id}/status`,
    { isActive },
    getAdminConfig()
  );

  return response.data;
};

export default API;