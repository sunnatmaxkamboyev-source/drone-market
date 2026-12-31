import { useEffect, useState } from "react";
import {
  Card,
  Form,
  Input,
  Button,
  Divider,
  message,
  Spin,
} from "antd";

import {
  UserRound,
  LockKeyhole,
  Mail,
  Save,
  ShieldCheck,
} from "lucide-react";

import {
  getAdminProfile,
  updateAdminProfile,
  changeAdminPassword,
} from "../../api/adminApi";

import "./AdminSettings.css";

const AdminSettings = () => {
  const [profileForm] = Form.useForm();
  const [passwordForm] = Form.useForm();

  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  // Admin profilini olish
  const fetchProfile = async () => {
    try {
      setLoading(true);

      const response = await getAdminProfile();

      profileForm.setFieldsValue({
        fullName: response.admin.fullName,
        email: response.admin.email,
      });
    } catch (error) {
      message.error(
        error.response?.data?.message ||
        "Admin profilini yuklashda xatolik."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  // Profilni saqlash
  const handleProfileUpdate = async (values) => {
    try {
      setSavingProfile(true);

      const response = await updateAdminProfile({
        fullName: values.fullName,
        email: values.email,
      });

      message.success(response.message);

      profileForm.setFieldsValue({
        fullName: response.admin.fullName,
        email: response.admin.email,
      });

      // Navbar uchun saqlangan admin ma'lumotlarini yangilash
      const savedAdmin = JSON.parse(
        sessionStorage.getItem("admin") || "{}"
      );

      sessionStorage.setItem(
        "admin",
        JSON.stringify({
          ...savedAdmin,
          ...response.admin,
        })
      );
    } catch (error) {
      message.error(
        error.response?.data?.message ||
        "Profilni yangilashda xatolik."
      );
    } finally {
      setSavingProfile(false);
    }
  };

  // Parolni o'zgartirish
  const handlePasswordUpdate = async (values) => {
    try {
      setSavingPassword(true);

      const response = await changeAdminPassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });

      message.success(response.message);

      passwordForm.resetFields();
    } catch (error) {
      message.error(
        error.response?.data?.message ||
        "Parolni o'zgartirishda xatolik."
      );
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-settings-loading">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="admin-settings">

      <div className="admin-settings-header">
        <div>
          <h1>Sozlamalar</h1>
          <p>Admin hisobingiz va xavfsizlik sozlamalarini boshqaring.</p>
        </div>

        <div className="admin-settings-security">
          <ShieldCheck size={20} />
          <span>Himoyalangan hisob</span>
        </div>
      </div>

      {/* PROFIL SOZLAMALARI */}
      <Card className="admin-settings-card">
        <div className="admin-settings-card-header">
          <div className="admin-settings-icon">
            <UserRound size={22} />
          </div>

          <div>
            <h2>Admin profili</h2>
            <p>Shaxsiy ma'lumotlaringizni boshqaring.</p>
          </div>
        </div>

        <Divider />

        <Form
          form={profileForm}
          layout="vertical"
          onFinish={handleProfileUpdate}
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
                message: "Kamida 3 ta belgi kiriting.",
              },
              {
                max: 100,
                message: "Eng ko'pi 100 ta belgi.",
              },
            ]}
          >
            <Input
              prefix={<UserRound size={17} />}
              placeholder="To'liq ismingiz"
              size="large"
            />
          </Form.Item>

          <Form.Item
            label="Email manzili"
            name="email"
            rules={[
              {
                required: true,
                message: "Emailni kiriting.",
              },
              {
                type: "email",
                message: "Email manzili noto'g'ri.",
              },
            ]}
          >
            <Input
              prefix={<Mail size={17} />}
              placeholder="admin@example.com"
              size="large"
            />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            icon={<Save size={17} />}
            loading={savingProfile}
          >
            O'zgarishlarni saqlash
          </Button>
        </Form>
      </Card>

      {/* PAROL SOZLAMALARI */}
      <Card className="admin-settings-card">
        <div className="admin-settings-card-header">
          <div className="admin-settings-icon password-icon">
            <LockKeyhole size={22} />
          </div>

          <div>
            <h2>Parolni o'zgartirish</h2>
            <p>Hisobingiz xavfsizligi uchun yangi parol o'rnating.</p>
          </div>
        </div>

        <Divider />

        <Form
          form={passwordForm}
          layout="vertical"
          onFinish={handlePasswordUpdate}
        >
          <Form.Item
            label="Joriy parol"
            name="currentPassword"
            rules={[
              {
                required: true,
                message: "Joriy parolni kiriting.",
              },
            ]}
          >
            <Input.Password
              placeholder="Joriy parolingiz"
              size="large"
            />
          </Form.Item>

          <Form.Item
            label="Yangi parol"
            name="newPassword"
            rules={[
              {
                required: true,
                message: "Yangi parolni kiriting.",
              },
              {
                min: 8,
                message: "Parol kamida 8 ta belgidan iborat bo'lishi kerak.",
              },
              {
                max: 72,
                message: "Parol juda uzun.",
              },
            ]}
          >
            <Input.Password
              placeholder="Yangi parol"
              size="large"
            />
          </Form.Item>

          <Form.Item
            label="Yangi parolni takrorlang"
            name="confirmPassword"
            dependencies={["newPassword"]}
            rules={[
              {
                required: true,
                message: "Parolni takrorlang.",
              },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (
                    !value ||
                    getFieldValue("newPassword") === value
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
              placeholder="Yangi parolni takrorlang"
              size="large"
            />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            icon={<LockKeyhole size={17} />}
            loading={savingPassword}
          >
            Parolni yangilash
          </Button>
        </Form>
      </Card>

    </div>
  );
};

export default AdminSettings;
