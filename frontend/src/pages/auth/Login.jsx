
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Form, Input, Button, message } from "antd";
import {
  MailOutlined,
  LockOutlined,
  ArrowRightOutlined,
} from "@ant-design/icons";

import { useCustomer } from "../../context/CustomerContext";
import "./Login.css";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useCustomer();

  const [loading, setLoading] = useState(false);

  const handleLogin = async (values) => {
    try {
      setLoading(true);

      await login(values.email, values.password);

      message.success("Tizimga muvaffaqiyatli kirdingiz!");

      navigate("/");
    } catch (error) {
      message.error(
        error.response?.data?.message ||
          "Email yoki parol noto'g'ri."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-left">
          <div className="auth-brand">
            <div className="auth-brand-icon">D</div>
            <span>DRONE MARKET</span>
          </div>

          <div className="auth-left-content">
            <span className="auth-eyebrow">
              FLIGHT INTO THE FUTURE
            </span>

            <h1>
              Texnologiyalar
              <br />
              olamiga xush
              <br />
              kelibsiz.
            </h1>

            <p>
              O'zingizga kerakli dronlarni toping,
              yangi imkoniyatlarni kashf eting.
            </p>
          </div>

          <div className="auth-left-footer">
            PREMIUM DRONE EXPERIENCE
          </div>
        </div>

        <div className="auth-right">
          <div className="auth-form-wrapper">
            <div className="auth-mobile-brand">
              <div className="auth-brand-icon">D</div>
              <span>DRONE MARKET</span>
            </div>

            <span className="auth-form-label">
              ACCOUNT LOGIN
            </span>

            <h2>Tizimga kirish</h2>

            <p className="auth-description">
              Hisobingizga kirish uchun ma'lumotlaringizni kiriting.
            </p>

            <Form
              layout="vertical"
              onFinish={handleLogin}
              requiredMark={false}
              className="auth-form"
            >
              <Form.Item
                label="Email manzil"
                name="email"
                rules={[
                  {
                    required: true,
                    message: "Email manzilni kiriting.",
                  },
                  {
                    type: "email",
                    message: "Email noto'g'ri.",
                  },
                ]}
              >
                <Input
                  size="large"
                  prefix={<MailOutlined />}
                  placeholder="example@gmail.com"
                />
              </Form.Item>

              <Form.Item
                label="Parol"
                name="password"
                rules={[
                  {
                    required: true,
                    message: "Parolni kiriting.",
                  },
                ]}
              >
                <Input.Password
                  size="large"
                  prefix={<LockOutlined />}
                  placeholder="Parolingizni kiriting"
                />
              </Form.Item>

              <Button
                type="primary"
                htmlType="submit"
                size="large"
                block
                loading={loading}
                className="auth-submit-button"
              >
                Tizimga kirish
                <ArrowRightOutlined />
              </Button>
            </Form>

            <div className="auth-switch">
              Hisobingiz yo'qmi?
              <Link to="/register"> Ro'yxatdan o'tish</Link>
            </div>

            <Link to="/" className="auth-back-home">
              ← Bosh sahifaga qaytish
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
