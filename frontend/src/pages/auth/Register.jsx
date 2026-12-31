import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Form, Input, Button, message } from "antd";
import {
  UserOutlined,
  MailOutlined,
  PhoneOutlined,
  LockOutlined,
  ArrowRightOutlined,
} from "@ant-design/icons";

import { registerCustomer } from "../../api/customerApi";
import "./Register.css";

const Register = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleRegister = async (values) => {
    try {
      setLoading(true);

      const response = await registerCustomer({
        fullName: values.fullName,
        email: values.email,
        phone: values.phone,
        password: values.password,
      });

      message.success(response.message);

      navigate("/verify-email", {
        state: {
          customerId: response.customerId,
          email: values.email,
        },
      });
    } catch (error) {
      message.error(
        error.response?.data?.message ||
          "Ro'yxatdan o'tishda xatolik yuz berdi."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-container">
        <div className="register-left">
          <div className="register-brand">
            <div className="register-brand-icon">D</div>
            <span>DRONE MARKET</span>
          </div>

          <div className="register-left-content">
            <span>JOIN OUR COMMUNITY</span>

            <h1>
              Yangi
              <br />
              imkoniyatlar
              <br />
              sari uching.
            </h1>

            <p>
              Drone Market bilan texnologiyalar olamini
              kashf eting va o'zingizga mos dronni toping.
            </p>
          </div>

          <div className="register-left-footer">
            PREMIUM DRONE EXPERIENCE
          </div>
        </div>

        <div className="register-right">
          <div className="register-form-wrapper">
            <div className="register-mobile-brand">
              <div className="register-brand-icon">D</div>
              <span>DRONE MARKET</span>
            </div>

            <span className="register-form-label">
              CREATE ACCOUNT
            </span>

            <h2>Hisob yaratish</h2>

            <p className="register-description">
              Ro'yxatdan o'tish uchun quyidagi ma'lumotlarni kiriting.
            </p>

            <Form
              layout="vertical"
              onFinish={handleRegister}
              requiredMark={false}
              className="register-form"
            >
              <Form.Item
                label="To'liq ism"
                name="fullName"
                rules={[
                  {
                    required: true,
                    message: "Ismingizni kiriting.",
                  },
                  {
                    min: 3,
                    message: "Ism kamida 3 ta belgidan iborat bo'lsin.",
                  },
                  {
                    max: 100,
                    message: "Ism juda uzun.",
                  },
                ]}
              >
                <Input
                  size="large"
                  prefix={<UserOutlined />}
                  placeholder="Ism va familiyangiz"
                />
              </Form.Item>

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
                label="Telefon raqam"
                name="phone"
                rules={[
                  {
                    required: true,
                    message: "Telefon raqamni kiriting.",
                  },
                  {
                    min: 7,
                    message: "Telefon raqam noto'g'ri.",
                  },
                  {
                    max: 20,
                    message: "Telefon raqam juda uzun.",
                  },
                ]}
              >
                <Input
                  size="large"
                  prefix={<PhoneOutlined />}
                  placeholder="+998 90 123 45 67"
                />
              </Form.Item>

              <Form.Item
                label="Parol"
                name="password"
                rules={[
                  {
                    required: true,
                    message: "Parol yarating.",
                  },
                  {
                    min: 8,
                    message: "Parol kamida 8 ta belgidan iborat bo'lsin.",
                  },
                  {
                    max: 72,
                    message: "Parol juda uzun.",
                  },
                ]}
              >
                <Input.Password
                  size="large"
                  prefix={<LockOutlined />}
                  placeholder="Kamida 8 ta belgi"
                />
              </Form.Item>

              <Form.Item
                label="Parolni tasdiqlang"
                name="confirmPassword"
                dependencies={["password"]}
                rules={[
                  {
                    required: true,
                    message: "Parolni qayta kiriting.",
                  },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (
                        !value ||
                        getFieldValue("password") === value
                      ) {
                        return Promise.resolve();
                      }

                      return Promise.reject(
                        new Error("Parollar bir xil emas.")
                      );
                    },
                  }),
                ]}
              >
                <Input.Password
                  size="large"
                  prefix={<LockOutlined />}
                  placeholder="Parolni qayta kiriting"
                />
              </Form.Item>

              <Button
                type="primary"
                htmlType="submit"
                size="large"
                block
                loading={loading}
                className="register-submit-button"
              >
                Ro'yxatdan o'tish
                <ArrowRightOutlined />
              </Button>
            </Form>

            <div className="register-switch">
              Hisobingiz bormi?
              <Link to="/login"> Tizimga kirish</Link>
            </div>

            <Link to="/" className="register-back-home">
              ← Bosh sahifaga qaytish
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
