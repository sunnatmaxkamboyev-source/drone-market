import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  Tags,
  ShoppingBag,
  Users,
  Settings,
  LogOut,
  Plane,
} from "lucide-react";

import { useAdmin } from "../../context/AdminContext";

import "./AdminSidebar.css";

function AdminSidebar() {
  const navigate = useNavigate();
  const { logout } = useAdmin();

  const menuItems = [
    {
      title: "Dashboard",
      path: "/admin/dashboard",
      icon: LayoutDashboard,
    },
    {
      title: "Mahsulotlar",
      path: "/admin/products",
      icon: Package,
    },
    {
      title: "Kategoriyalar",
      path: "/admin/categories",
      icon: Tags,
    },
    {
      title: "Buyurtmalar",
      path: "/admin/orders",
      icon: ShoppingBag,
    },
    {
      title: "Mijozlar",
      path: "/admin/customers",
      icon: Users,
    },
    {
      title: "Sozlamalar",
      path: "/admin/settings",
      icon: Settings,
    },
  ];

  const handleLogout = () => {
    logout();
    navigate("/admin/login", { replace: true });
  };

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar-brand">
        <div className="admin-brand-icon">
          <Plane size={24} />
        </div>

        <div>
          <h2>DRONE<span>MARKET</span></h2>
          <p>Admin Panel</p>
        </div>
      </div>

      <div className="admin-sidebar-section">
        <span className="admin-sidebar-label">ASOSIY MENYU</span>

        <nav className="admin-sidebar-menu">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `admin-sidebar-link ${isActive ? "active" : ""}`
                }
              >
                <Icon size={19} />
                <span>{item.title}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="admin-sidebar-bottom">
        <button
          className="admin-sidebar-logout"
          onClick={handleLogout}
        >
          <LogOut size={19} />
          <span>Tizimdan chiqish</span>
        </button>
      </div>
    </aside>
  );
}

export default AdminSidebar;
