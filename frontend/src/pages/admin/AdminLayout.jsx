import { Outlet } from "react-router-dom";

import AdminSidebar from "../../components/admin/AdminSidebar";
import AdminNavbar from "../../components/admin/AdminNavbar";

import "./AdminLayout.css";

function AdminLayout() {
  return (
    <div className="admin-layout">

      {/* Chap navigatsiya */}
      <AdminSidebar />

      {/* Asosiy kontent */}
      <div className="admin-layout-main">

        {/* Yuqori panel */}
        <AdminNavbar />

        {/* Sahifalar */}
        <main className="admin-layout-content">
          <Outlet />
        </main>

      </div>

    </div>
  );
}

export default AdminLayout;
