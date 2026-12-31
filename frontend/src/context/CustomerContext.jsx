import {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";

import {
  loginCustomer as loginCustomerAPI,
  getCustomerProfile,
  updateCustomerProfile as updateCustomerProfileAPI,
} from "../api/customerApi";

const CustomerContext = createContext(null);

export const CustomerProvider = ({ children }) => {
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);

  // LOGIN
  const login = async (email, password) => {
    const response = await loginCustomerAPI({
      email,
      password,
    });

    sessionStorage.setItem("customerToken", response.token);
    setCustomer(response.customer);

    return response;
  };

  // LOGOUT
  const logout = () => {
    sessionStorage.removeItem("customerToken");
    setCustomer(null);
  };

  // GET CUSTOMER PROFILE
  const refreshCustomer = async () => {
    const token = sessionStorage.getItem("customerToken");

    if (!token) {
      setCustomer(null);
      return null;
    }

    const response = await getCustomerProfile(token);

    setCustomer(response.customer);

    return response.customer;
  };

  // UPDATE CUSTOMER PROFILE
  const updateProfile = async (data) => {
    const token = sessionStorage.getItem("customerToken");

    if (!token) {
      throw new Error("Tizimga qayta kiring.");
    }

    const response = await updateCustomerProfileAPI(data, token);

    setCustomer(response.customer);

    return response;
  };

  // CHECK CUSTOMER AUTH
  useEffect(() => {
    const checkCustomer = async () => {
      const token = sessionStorage.getItem("customerToken");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await getCustomerProfile(token);
        setCustomer(response.customer);
      } catch (error) {
        sessionStorage.removeItem("customerToken");
        setCustomer(null);
      } finally {
        setLoading(false);
      }
    };

    checkCustomer();
  }, []);

  return (
    <CustomerContext.Provider
      value={{
        customer,
        loading,
        login,
        logout,
        refreshCustomer,
        updateProfile,
        setCustomer,
      }}
    >
      {children}
    </CustomerContext.Provider>
  );
};

export const useCustomer = () => {
  const context = useContext(CustomerContext);

  if (!context) {
    throw new Error(
      "useCustomer CustomerProvider ichida ishlatilishi kerak."
    );
  }

  return context;
};
