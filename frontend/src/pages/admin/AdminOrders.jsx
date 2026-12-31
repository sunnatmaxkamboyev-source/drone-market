import { useEffect, useState } from "react";

import {
  Table,
  Input,
  Select,
  Button,
  Tag,
  Space,
  Modal,
  Descriptions,
  Image,
  Empty,
  message,
  Divider,
} from "antd";

import {
  SearchOutlined,
  ReloadOutlined,
  EyeOutlined,
  ShoppingOutlined,
} from "@ant-design/icons";

import {
  getAllOrders,
  getOrderById,
  updateOrderStatus,
} from "../../api/orderApi";

import "./AdminOrders.css";

// Buyurtma holatlari
const STATUS_OPTIONS = [
  { value: "pending", label: "Kutilmoqda" },
  { value: "confirmed", label: "Tasdiqlangan" },
  { value: "processing", label: "Tayyorlanmoqda" },
  { value: "shipped", label: "Yuborilgan" },
  { value: "delivered", label: "Yetkazilgan" },
  { value: "cancelled", label: "Bekor qilingan" },
];

// Holat ko'rinishi
const STATUS_CONFIG = {
  pending: { label: "Kutilmoqda", color: "orange" },
  confirmed: { label: "Tasdiqlangan", color: "blue" },
  processing: { label: "Tayyorlanmoqda", color: "processing" },
  shipped: { label: "Yuborilgan", color: "cyan" },
  delivered: { label: "Yetkazilgan", color: "success" },
  cancelled: { label: "Bekor qilingan", color: "error" },
};

// Narx formatlash
const formatPrice = (price) => {
  return `${new Intl.NumberFormat("uz-UZ").format(price)} so'm`;
};

// Sana formatlash
const formatDate = (date) => {
  return new Date(date).toLocaleString("uz-UZ", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
};

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
  });

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  // Buyurtmalarni serverdan olish
  const fetchOrders = async () => {
    try {
      setLoading(true);

      const result = await getAllOrders({
        page,
        limit: 10,
        search: search.trim(),
        status,
      });

      setOrders(result.orders || []);

      setPagination(
        result.pagination || {
          total: 0,
          page: 1,
          limit: 10,
          totalPages: 0,
        }
      );
    } catch (error) {
      message.error(
        error.response?.data?.message ||
          error.message ||
          "Buyurtmalarni yuklashda xatolik."
      );
    } finally {
      setLoading(false);
    }
  };

  // Qidiruv, filter yoki sahifa o'zgarganda yuklash
  useEffect(() => {
    fetchOrders();
  }, [page, search, status]);

  // Buyurtma tafsilotlarini ochish
  const openOrderDetails = async (id) => {
    try {
      setModalOpen(true);
      setDetailLoading(true);
      setSelectedOrder(null);

      const result = await getOrderById(id);

      setSelectedOrder(result.order);
    } catch (error) {
      message.error(
        error.response?.data?.message ||
          "Buyurtma tafsilotlarini olishda xatolik."
      );

      setModalOpen(false);
    } finally {
      setDetailLoading(false);
    }
  };

  // Modalni yopish
  const closeModal = () => {
    setModalOpen(false);
    setSelectedOrder(null);
  };

  // Buyurtma holatini yangilash
  const handleStatusChange = async (id, newStatus) => {
    try {
      setUpdatingId(id);

      await updateOrderStatus(id, newStatus);

      message.success("Buyurtma holati yangilandi.");

      await fetchOrders();

      // Modal ochiq bo'lsa, uning ma'lumotlarini ham yangilash
      if (selectedOrder?._id === id) {
        const result = await getOrderById(id);
        setSelectedOrder(result.order);
      }
    } catch (error) {
      message.error(
        error.response?.data?.message ||
          "Buyurtma holatini yangilashda xatolik."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Jadval ustunlari
  const columns = [
    {
      title: "Buyurtma ID",
      dataIndex: "_id",
      key: "_id",
      width: 130,
      render: (id) => (
        <span className="order-id">
          #{id.slice(-8).toUpperCase()}
        </span>
      ),
    },
    {
      title: "Mijoz",
      dataIndex: "fullName",
      key: "fullName",
      render: (name) => (
        <span className="order-customer-name">
          {name}
        </span>
      ),
    },
    {
      title: "Telefon",
      dataIndex: "phone",
      key: "phone",
    },
    {
      title: "Mahsulotlar",
      dataIndex: "items",
      key: "items",
      render: (items) => (
        <Tag color="blue">
          {items?.reduce(
            (total, item) => total + item.quantity,
            0
          ) || 0} ta
        </Tag>
      ),
    },
    {
      title: "Jami summa",
      dataIndex: "totalPrice",
      key: "totalPrice",
      render: (price) => (
        <span className="order-total-price">
          {formatPrice(price)}
        </span>
      ),
    },
    {
      title: "Sana",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (date) => (
        <span className="order-date">
          {formatDate(date)}
        </span>
      ),
    },
    {
      title: "Holati",
      dataIndex: "status",
      key: "status",
      width: 175,
      render: (currentStatus, record) => {
        const config = STATUS_CONFIG[currentStatus];

        return (
          <Select
            value={currentStatus}
            options={STATUS_OPTIONS}
            size="small"
            style={{ width: 155 }}
            loading={updatingId === record._id}
            disabled={updatingId === record._id}
            onChange={(value) =>
              handleStatusChange(record._id, value)
            }
          />
        );
      },
    },
    {
      title: "Amallar",
      key: "actions",
      width: 90,
      render: (_, record) => (
        <Button
          type="text"
          icon={<EyeOutlined />}
          onClick={() => openOrderDetails(record._id)}
        >
          Ko'rish
        </Button>
      ),
    },
  ];

  return (
    <div className="admin-orders">
      {/* Sahifa sarlavhasi */}
      <div className="orders-heading">
        <div>
          <h1>Buyurtmalar</h1>
          <p>
            Do'koningiz buyurtmalarini boshqaring va
            ularning holatini nazorat qiling.
          </p>
        </div>

        <Button
          icon={<ReloadOutlined />}
          onClick={fetchOrders}
          loading={loading}
        >
          Yangilash
        </Button>
      </div>

      {/* Statistika */}
      <div className="orders-summary">
        <div className="orders-summary-card">
          <div className="orders-summary-icon">
            <ShoppingOutlined />
          </div>

          <div>
            <span>Jami buyurtmalar</span>
            <h2>{pagination.total}</h2>
          </div>
        </div>
      </div>

      {/* Qidiruv va filter */}
      <div className="orders-toolbar">
        <Input
          prefix={<SearchOutlined />}
          placeholder="Ism, telefon yoki buyurtma ID..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          allowClear
        />

        <Select
          value={status}
          onChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
          options={[
            { value: "all", label: "Barcha holatlar" },
            ...STATUS_OPTIONS,
          ]}
          style={{ width: 200 }}
        />
      </div>

      {/* Buyurtmalar jadvali */}
      <div className="orders-table-wrapper">
        <Table
          columns={columns}
          dataSource={orders}
          rowKey="_id"
          loading={loading}
          scroll={{ x: 1100 }}
          pagination={{
            current: page,
            pageSize: 10,
            total: pagination.total,
            showSizeChanger: false,
            showTotal: (total) =>
              `Jami ${total} ta buyurtma`,
            onChange: (nextPage) => {
              setPage(nextPage);
            },
          }}
          locale={{
            emptyText: (
              <Empty description="Buyurtmalar topilmadi" />
            ),
          }}
        />
      </div>

      {/* Buyurtma tafsilotlari modal */}
      <Modal
        title="Buyurtma tafsilotlari"
        open={modalOpen}
        onCancel={closeModal}
        footer={[
          <Button key="close" onClick={closeModal}>
            Yopish
          </Button>,
        ]}
        width={750}
        destroyOnHidden
      >
        {detailLoading ? (
          <div className="order-detail-loading">
            Yuklanmoqda...
          </div>
        ) : selectedOrder ? (
          <div className="order-detail-content">
            <Descriptions
              title="Mijoz ma'lumotlari"
              bordered
              column={1}
              size="small"
            >
              <Descriptions.Item label="Buyurtma ID">
                {selectedOrder._id}
              </Descriptions.Item>

              <Descriptions.Item label="Ism">
                {selectedOrder.fullName}
              </Descriptions.Item>

              <Descriptions.Item label="Telefon">
                {selectedOrder.phone}
              </Descriptions.Item>

              <Descriptions.Item label="Manzil">
                {selectedOrder.address}
              </Descriptions.Item>

              <Descriptions.Item label="Izoh">
                {selectedOrder.comment || "Izoh yo'q"}
              </Descriptions.Item>

              <Descriptions.Item label="Buyurtma sanasi">
                {formatDate(selectedOrder.createdAt)}
              </Descriptions.Item>

              <Descriptions.Item label="Holati">
                <Tag color={STATUS_CONFIG[selectedOrder.status]?.color || "default"}>
                  {STATUS_CONFIG[selectedOrder.status]?.label || selectedOrder.status}
                </Tag>
              </Descriptions.Item>
            </Descriptions>

            <Divider />

            <h3>Buyurtma mahsulotlari</h3>

            <div className="order-detail-products">
              {selectedOrder.items?.map((item, index) => (
                <div
                  className="order-detail-product"
                  key={`${item.product}-${index}`}
                >
                  <Image
                    src={item.image}
                    width={65}
                    height={65}
                    style={{
                      objectFit: "contain",
                      borderRadius: 8,
                    }}
                    fallback="https://placehold.co/100x100?text=No+Image"
                  />

                  <div className="order-detail-product-info">
                    <strong>{item.name}</strong>

                    <span>
                      {formatPrice(item.price)} × {item.quantity}
                    </span>
                  </div>

                  <strong>
                    {formatPrice(item.price * item.quantity)}
                  </strong>
                </div>
              ))}
            </div>

            <Divider />

            <div className="order-detail-total">
              <span>Umumiy summa:</span>
              <strong>
                {formatPrice(selectedOrder.totalPrice)}
              </strong>
            </div>

            <Divider />

            <div className="order-detail-status">
              <span>Buyurtma holatini o'zgartirish:</span>

              <Select
                value={selectedOrder.status}
                options={STATUS_OPTIONS}
                style={{ width: 200 }}
                loading={updatingId === selectedOrder._id}
                onChange={(value) =>
                  handleStatusChange(selectedOrder._id, value)
                }
              />
            </div>
          </div>
        ) : (
          <Empty description="Buyurtma topilmadi" />
        )}
      </Modal>
    </div>
  );
}

export default AdminOrders;
