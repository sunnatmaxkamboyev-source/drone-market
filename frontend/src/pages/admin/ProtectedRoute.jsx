import { Navigate, Outlet } from "react-router-dom";
import { useAdmin } from "../../context/AdminContext";

function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAdmin();

  if (isLoading) {
    return (
      <div className="admin-auth-loading">
        Admin ma'lumotlari tekshirilmoqda...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
