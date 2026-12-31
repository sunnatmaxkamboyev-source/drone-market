import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Form, Input, Button, message } from "antd";
import { MailOutlined, SafetyCertificateOutlined } from "@ant-design/icons";

import { verifyCustomerEmail } from "../../api/customerApi";
import "./VerifyEmail.css";

const VerifyEmail = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const customerId = location.state?.customerId;
  const email = location.state?.email;

  const [loading, setLoading] = useState(false);

  const handleVerify = async (values) => {
    try {
      setLoading(true);

      const response = await verifyCustomerEmail({
        customerId,
        code: values.code,
      });

      message.success(response.message);

      navigate("/login", {
        state: {
          email,
          verified: true,
        },
      });
    } catch (error) {
      message.error(
        error.response?.data?.message ||
          "Emailni tasdiqlashda xatolik yuz berdi."
      );
    } finally {
      setLoading(false);
    }
  };

  if (!customerId) {
    return (
      <div className="verify-page">
        <div className="verify-card">
          <h2>Tasdiqlash ma'lumotlari topilmadi</h2>
          <p>Ro'yxatdan o'tish sahifasidan qayta boshlang.</p>
          <Link to="/register">Ro'yxatdan o'tish</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="verify-page">
      <div className="verify-card">
        <div className="verify-icon">
          <SafetyCertificateOutlined />
        </div>

        <span className="verify-label">EMAIL VERIFICATION</span>

        <h1>Emailingizni tasdiqlang</h1>

        <p className="verify-description">
          Akkauntingizni faollashtirish uchun email manzilingizga
          yuborilgan 6 xonali kodni kiriting.
        </p>

        {email && (
          <div className="verify-email">
            <MailOutlined />
            <span>{email}</span>
          </div>
        )}

        <Form
          layout="vertical"
          onFinish={handleVerify}
          requiredMark={false}
          className="verify-form"
        >
          <Form.Item
            label="Tasdiqlash kodi"
            name="code"
            rules={[
              {
                required: true,
                message: "Tasdiqlash kodini kiriting.",
              },
              {
                pattern: /^\d{6}$/,
                message: "Kod 6 ta raqamdan iborat bo'lishi kerak.",
              },
            ]}
          >
            <Input
              size="large"
              maxLength={6}
              placeholder="000000"
              className="verify-code-input"
              autoComplete="one-time-code"
            />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            size="large"
            block
            loading={loading}
            className="verify-submit-button"
          >
            Emailni tasdiqlash
          </Button>
        </Form>

        <div className="verify-bottom">
          <Link to="/register">← Ro'yxatdan o'tishga qaytish</Link>
        </div>
      </div>
    </div>
  );
};

export default VerifyEmail;
