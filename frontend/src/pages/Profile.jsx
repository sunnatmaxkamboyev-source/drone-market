import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Form,
  Input,
  Button,
  message,
  Tag,
  Empty,
  Spin,
  Modal,
  Divider,
} from "antd";

import {
  UserRound,
  Mail,
  Phone,
  CalendarDays,
  ShieldCheck,
  Save,
  LogOut,
  Package,
  Clock,
  MapPin,
  XCircle,
  Trash2,
  RefreshCw,
  ShoppingBag,
} from "lucide-react";

import { useCustomer } from "../context/CustomerContext";

import {
  getMyOrders,
  cancelMyOrder,
  hideMyOrder,
} from "../api/orderApi";

import "./Profile.css";

const STATUS_CONFIG = {
  pending: {
    label: "Yangi",
    color: "gold",
  },
  confirmed: {
    label: "Tasdiqlangan",
    color: "blue",
  },
  processing: {
    label: "Tayyorlanmoqda",
    color: "processing",
  },
  shipped: {
    label: "Yetkazilmoqda",
    color: "cyan",
  },
  delivered: {
    label: "Yetkazildi",
    color: "success",
  },
  cancelled: {
    label: "Bekor qilingan",
    color: "error",
  },
};

function formatPrice(price) {
  return new Intl.NumberFormat("uz-UZ").format(price || 0);
}

function formatDate(date) {
  if (!date) return "Sana mavjud emas";

  return new Date(date).toLocaleString("uz-UZ", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function Profile() {
  const { customer, updateProfile, logout } = useCustomer();

  const navigate = useNavigate();
  const [form] = Form.useForm();

  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);

  // BUYURTMALAR
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [orderActionLoading, setOrderActionLoading] = useState("");

  // MIJOZ BUYURTMALARINI OLISH
  const fetchOrders = async () => {
    try {
      setOrdersLoading(true);

      const response = await getMyOrders({
        page: 1,
        limit: 50,
      });

      if (!response.success) {
        throw new Error(
          response.message || "Buyurtmalarni olishda xatolik."
        );
      }

      setOrders(response.orders || []);
    } catch (error) {
      message.error(
        error.response?.data?.message ||
          error.message ||
          "Buyurtmalarni yuklashda xatolik."
      );
    } finally {
      setOrdersLoading(false);
    }
  };

  useEffect(() => {
    if (customer) {
      form.setFieldsValue({
        fullName: customer.fullName,
        email: customer.email,
        phone: customer.phone,
      });
    }
  }, [customer, form]);

  useEffect(() => {
    if (customer) {
      fetchOrders();
    }
  }, [customer]);

  // PROFILNI YANGILASH
  const handleUpdate = async (values) => {
    try {
      setLoading(true);

      const response = await updateProfile({
        fullName: values.fullName,
        phone: values.phone,
      });

      message.success(
        response.message || "Profil muvaffaqiyatli yangilandi."
      );

      setEditing(false);
    } catch (error) {
      message.error(
        error.response?.data?.message ||
          error.message ||
          "Profilni yangilashda xatolik."
      );
    } finally {
      setLoading(false);
    }
  };

  // AKKAUNTDAN CHIQISH
  const handleLogout = () => {
    logout();
    message.success("Akkauntdan chiqdingiz.");
    navigate("/");
  };

  // BUYURTMANI BEKOR QILISH
  const handleCancelOrder = (order) => {
    Modal.confirm({
      title: "Buyurtmani bekor qilmoqchimisiz?",
      content:
        "Ushbu buyurtma bekor qilinadi. Bu amalni qaytarib bo'lmaydi.",
      okText: "Ha, bekor qilish",
      cancelText: "Ortga",
      okButtonProps: {
        danger: true,
      },
      onOk: async () => {
        try {
          setOrderActionLoading(order._id);

          const response = await cancelMyOrder(order._id);

          message.success(
            response.message || "Buyurtma bekor qilindi."
          );

          await fetchOrders();
        } catch (error) {
          message.error(
            error.response?.data?.message ||
              error.message ||
              "Buyurtmani bekor qilishda xatolik."
          );
        } finally {
          setOrderActionLoading("");
        }
      },
    });
  };

  // BUYURTMANI TARIXDAN YASHIRISH
  const handleHideOrder = (order) => {
    Modal.confirm({
      title: "Buyurtmani tarixdan o'chirasizmi?",
      content:
        "Buyurtma profilingizda ko'rinmaydi, lekin admin tizimida saqlanib qoladi.",
      okText: "Ha, o'chirish",
      cancelText: "Ortga",
      okButtonProps: {
        danger: true,
      },
      onOk: async () => {
        try {
          setOrderActionLoading(order._id);

          const response = await hideMyOrder(order._id);

          message.success(
            response.message || "Buyurtma tarixdan olib tashlandi."
          );

          await fetchOrders();
        } catch (error) {
          message.error(
            error.response?.data?.message ||
              error.message ||
              "Buyurtmani o'chirishda xatolik."
          );
        } finally {
          setOrderActionLoading("");
        }
      },
    });
  };

  if (!customer) {
    return (
      <div className="profile-loading">
        <Spin size="large" />
        <p>Profil ma'lumotlari yuklanmoqda...</p>
      </div>
    );
  }

  const initials = customer.fullName
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="profile-page">
      <div className="profile-container">

        {/* PROFILE HEADER */}
        <div className="profile-header">
          <div>
            <span className="profile-label">MY ACCOUNT</span>
            <h1>Mening profilim</h1>
            <p>Shaxsiy ma'lumotlaringiz va buyurtmalaringizni boshqaring.</p>
          </div>
        </div>

        {/* PROFILE CONTENT */}
        <div className="profile-content">

          {/* LEFT SIDEBAR */}
          <div className="profile-sidebar">
            <div className="profile-avatar">
              {initials}
            </div>

            <h2>{customer.fullName}</h2>
            <p>{customer.email}</p>

            <div className="profile-status">
              <ShieldCheck size={17} />
              <span>
                {customer.isEmailVerified
                  ? "Email tasdiqlangan"
                  : "Email tasdiqlanmagan"}
              </span>
            </div>

            <div className="profile-sidebar-divider" />

            <div className="profile-member">
              <CalendarDays size={18} />
              <div>
                <span>Ro'yxatdan o'tgan sana</span>
                <strong>
                  {customer.createdAt
                    ? new Date(customer.createdAt).toLocaleDateString(
                        "uz-UZ"
                      )
                    : "Ma'lumot yo'q"}
                </strong>
              </div>
            </div>

            <Button
              danger
              icon={<LogOut size={17} />}
              onClick={handleLogout}
              block
              className="profile-logout"
            >
              Akkauntdan chiqish
            </Button>
          </div>

          {/* RIGHT CONTENT */}
          <div className="profile-main">

            {/* PERSONAL DETAILS */}
            <div className="profile-details">
              <div className="profile-details-header">
                <div>
                  <h2>Shaxsiy ma'lumotlar</h2>
                  <p>Profilingizdagi ma'lumotlarni boshqaring.</p>
                </div>

                {!editing && (
                  <Button
                    type="primary"
                    onClick={() => setEditing(true)}
                  >
                    Tahrirlash
                  </Button>
                )}
              </div>

              <Form
                form={form}
                layout="vertical"
                onFinish={handleUpdate}
                requiredMark={false}
              >
                <Form.Item
                  label={
                    <span className="profile-form-label">
                      <UserRound size={16} />
                      To'liq ism
                    </span>
                  }
                  name="fullName"
                  rules={[
                    {
                      required: true,
                      message: "Ismingizni kiriting.",
                    },
                    {
                      min: 3,
                      max: 100,
                      message:
                        "Ism 3 dan 100 belgigacha bo'lishi kerak.",
                    },
                  ]}
                >
                  <Input
                    size="large"
                    disabled={!editing}
                    placeholder="To'liq ismingiz"
                  />
                </Form.Item>

                <Form.Item
                  label={
                    <span className="profile-form-label">
                      <Mail size={16} />
                      Email manzil
                    </span>
                  }
                  name="email"
                >
                  <Input size="large" disabled />
                </Form.Item>

                <Form.Item
                  label={
                    <span className="profile-form-label">
                      <Phone size={16} />
                      Telefon raqam
                    </span>
                  }
                  name="phone"
                  rules={[
                    {
                      required: true,
                      message: "Telefon raqamingizni kiriting.",
                    },
                    {
                      min: 7,
                      max: 20,
                      message:
                        "Telefon raqam 7 dan 20 belgigacha bo'lishi kerak.",
                    },
                  ]}
                >
                  <Input
                    size="large"
                    disabled={!editing}
                    placeholder="+998 90 123 45 67"
                  />
                </Form.Item>

                {editing && (
                  <div className="profile-form-actions">
                    <Button
                      onClick={() => {
                        form.setFieldsValue({
                          fullName: customer.fullName,
                          email: customer.email,
                          phone: customer.phone,
                        });

                        setEditing(false);
                      }}
                    >
                      Bekor qilish
                    </Button>

                    <Button
                      type="primary"
                      htmlType="submit"
                      loading={loading}
                      icon={<Save size={17} />}
                    >
                      Saqlash
                    </Button>
                  </div>
                )}
              </Form>
            </div>

            {/* ORDER HISTORY */}
            <div className="profile-orders">

              <div className="profile-orders-header">
                <div>
                  <div className="profile-orders-title">
                    <ShoppingBag size={22} />
                    <h2>Buyurtmalar tarixi</h2>
                  </div>

                  <p>
                    Siz bergan barcha buyurtmalar shu yerda ko'rinadi.
                  </p>
                </div>

                <Button
                  icon={<RefreshCw size={16} />}
                  onClick={fetchOrders}
                  loading={ordersLoading}
                >
                  Yangilash
                </Button>
              </div>

              <Divider />

              {ordersLoading ? (
                <div className="profile-orders-loading">
                  <Spin size="large" />
                  <p>Buyurtmalar yuklanmoqda...</p>
                </div>
              ) : orders.length === 0 ? (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description="Hozircha buyurtmalaringiz mavjud emas."
                >
                  <Button
                    type="primary"
                    onClick={() => navigate("/catalog")}
                  >
                    Xarid qilish
                  </Button>
                </Empty>
              ) : (
                <div className="profile-orders-list">
                  {orders.map((order) => {
                    const status =
                      STATUS_CONFIG[order.status] || {
                        label: order.status,
                        color: "default",
                      };

                    const isActionLoading =
                      orderActionLoading === order._id;

                    return (
                      <div
                        className="profile-order-card"
                        key={order._id}
                      >
                        {/* ORDER TOP */}
                        <div className="profile-order-top">
                          <div>
                            <span className="profile-order-id">
                              BUYURTMA №
                            </span>

                            <h3>
                              #{order._id.slice(-8).toUpperCase()}
                            </h3>
                          </div>

                          <Tag color={status.color}>
                            {status.label}
                          </Tag>
                        </div>

                        {/* ORDER INFO */}
                        <div className="profile-order-info">
                          <div>
                            <CalendarDays size={16} />
                            <span>{formatDate(order.createdAt)}</span>
                          </div>

                          <div>
                            <Package size={16} />
                            <span>
                              {order.items?.length || 0} xil mahsulot
                            </span>
                          </div>

                          <div>
                            <MapPin size={16} />
                            <span>{order.address}</span>
                          </div>
                        </div>

                        {/* ORDER ITEMS */}
                        <div className="profile-order-products">
                          {order.items?.map((item, index) => (
                            <div
                              className="profile-order-product"
                              key={`${order._id}-${index}`}
                            >
                              <div className="profile-order-product-image">
                                {item.image ? (
                                  <img
                                    src={item.image}
                                    alt={item.name}
                                  />
                                ) : (
                                  <Package size={22} />
                                )}
                              </div>

                              <div className="profile-order-product-info">
                                <strong>{item.name}</strong>
                                <span>
                                  {formatPrice(item.price)} so'm ×{" "}
                                  {item.quantity}
                                </span>
                              </div>

                              <strong className="profile-order-item-total">
                                {formatPrice(
                                  item.price * item.quantity
                                )}{" "}
                                so'm
                              </strong>
                            </div>
                          ))}
                        </div>

                        {/* ORDER BOTTOM */}
                        <div className="profile-order-bottom">
                          <div className="profile-order-total">
                            <span>Jami summa</span>
                            <strong>
                              {formatPrice(order.totalPrice)} so'm
                            </strong>
                          </div>

                          <div className="profile-order-actions">

                            {order.status === "pending" && (
                              <Button
                                danger
                                icon={<XCircle size={16} />}
                                loading={isActionLoading}
                                disabled={Boolean(orderActionLoading)}
                                onClick={() =>
                                  handleCancelOrder(order)
                                }
                              >
                                Bekor qilish
                              </Button>
                            )}

                            {order.status === "cancelled" && (
                              <Button
                                danger
                                icon={<Trash2 size={16} />}
                                loading={isActionLoading}
                                disabled={Boolean(orderActionLoading)}
                                onClick={() =>
                                  handleHideOrder(order)
                                }
                              >
                                O'chirish
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;
