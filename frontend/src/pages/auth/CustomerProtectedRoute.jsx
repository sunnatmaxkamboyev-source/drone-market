import { Navigate, Outlet } from "react-router-dom";
import { Spin } from "antd";
import { useCustomer } from "../../context/CustomerContext";

function CustomerProtectedRoute() {
  const { customer, loading } = useCustomer();

  if (loading) {
    return (
      <div
        style={{
          minHeight: "60vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Spin size="large" />
      </div>
    );
  }

  if (!customer) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

export default CustomerProtectedRoute;
