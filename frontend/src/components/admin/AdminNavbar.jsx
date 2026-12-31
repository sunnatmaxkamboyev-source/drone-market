import { Bell, Search, ShieldCheck } from "lucide-react";
import { Avatar, Badge } from "antd";
import { useAdmin } from "../../context/AdminContext";

import "./AdminNavbar.css";

function AdminNavbar({ title }) {
  const { admin } = useAdmin();

  return (
    <header className="admin-navbar">
      <div className="admin-navbar-left">
        <div>
          <h1>{title || "Dashboard"}</h1>
          <p>Drone Market boshqaruv tizimi</p>
        </div>
      </div>

      <div className="admin-navbar-right">
        <div className="admin-navbar-search">
          <Search size={17} />
          <input
            type="text"
            placeholder="Qidirish..."
          />
        </div>

        <Badge dot color="#16a34a">
          <button
            type="button"
            className="admin-navbar-notification"
            aria-label="Bildirishnomalar"
          >
            <Bell size={19} />
          </button>
        </Badge>

        <div className="admin-navbar-profile">
          <Avatar
            size={40}
            style={{
              backgroundColor: "#1677ff",
              fontWeight: 600,
            }}
          >
            {admin?.fullName?.charAt(0)?.toUpperCase() || "A"}
          </Avatar>

          <div className="admin-navbar-user-info">
            <strong>{admin?.fullName || "Admin"}</strong>
            <span>
              <ShieldCheck size={12} />
              Administrator
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}

export default AdminNavbar;
