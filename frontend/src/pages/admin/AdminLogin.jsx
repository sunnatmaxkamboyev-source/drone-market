import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LockKeyhole, Mail, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { Button, Input, Alert } from "antd";
import { useAdmin } from "../../context/AdminContext";
import "./AdminLogin.css";

function AdminLogin() {
  const navigate = useNavigate();
  const { login } = useAdmin();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.email.trim() || !formData.password) {
      setError("Email va parolni kiriting.");
      return;
    }

    try {
      setLoading(true);

      await login(
        formData.email.trim(),
        formData.password
      );

      navigate("/admin/dashboard", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Login amalga oshmadi. Ma'lumotlarni tekshiring."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">

        <div className="admin-login-logo">
          <div className="admin-login-logo-icon">
            <ShieldCheck size={27} />
          </div>

          <span>DRONE<span>MARKET</span></span>
        </div>

        <div className="admin-login-heading">
          <h1>Admin panel</h1>
          <p>Boshqaruv tizimiga kirish</p>
        </div>

        {error && (
          <Alert
            message={error}
            type="error"
            showIcon
            className="admin-login-alert"
          />
        )}

        <form onSubmit={handleSubmit}>

          <div className="admin-login-field">
            <label>Email manzil</label>

            <Input
              size="large"
              prefix={<Mail size={18} />}
              type="email"
              name="email"
              placeholder="admin@example.com"
              value={formData.email}
              onChange={handleChange}
              autoComplete="username"
              required
            />
          </div>

          <div className="admin-login-field">
            <label>Parol</label>

            <Input
              size="large"
              prefix={<LockKeyhole size={18} />}
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Parolingizni kiriting"
              value={formData.password}
              onChange={handleChange}
              autoComplete="current-password"
              suffix={
                <button
                  type="button"
                  className="admin-password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword ? "Parolni yashirish" : "Parolni ko'rsatish"
                  }
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              }
              required
            />
          </div>

          <Button
            type="primary"
            htmlType="submit"
            size="large"
            block
            loading={loading}
            className="admin-login-button"
          >
            Tizimga kirish
          </Button>

        </form>

        <div className="admin-login-footer">
          <LockKeyhole size={14} />
          <span>Faqat vakolatli administratorlar uchun</span>
        </div>

      </div>
    </div>
  );
}

export default AdminLogin;
