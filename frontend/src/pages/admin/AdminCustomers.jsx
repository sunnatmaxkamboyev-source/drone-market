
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
  Avatar,
  Empty,
  message,
  Popconfirm,
} from "antd";

import {
  SearchOutlined,
  ReloadOutlined,
  EyeOutlined,
  UserOutlined,
  StopOutlined,
  CheckCircleOutlined,
} from "@ant-design/icons";

import {
  getAllCustomers,
  getCustomerById,
  updateCustomerStatus,
} from "../../api/customerApi";

import "./AdminCustomers.css";

const formatDate = (date) => {
  if (!date) return "Ma'lumot yo'q";

  return new Date(date).toLocaleString("uz-UZ", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(false);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 0,
    limit: 10,
  });

  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  // CUSTOMERS FETCH
  const fetchCustomers = async () => {
    try {
      setLoading(true);

      const params = {
        page,
        limit: 10,
        search: search.trim(),
      };

      if (status !== "all") {
        params.status = status;
      }

      const response = await getAllCustomers(params);

      setCustomers(response.customers || []);
      setPagination(
        response.pagination || {
          total: 0,
          totalPages: 0,
          limit: 10,
        }
      );
    } catch (error) {
      message.error(
        error.response?.data?.message ||
        error.message ||
        "Mijozlarni yuklashda xatolik."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [page, search, status]);

  // CUSTOMER DETAILS
  const openCustomerDetails = async (id) => {
    try {
      setModalOpen(true);
      setDetailLoading(true);
      setSelectedCustomer(null);

      const response = await getCustomerById(id);

      setSelectedCustomer(response.customer);
    } catch (error) {
      message.error(
        error.response?.data?.message ||
        "Mijoz ma'lumotlarini olishda xatolik."
      );

      setModalOpen(false);
    } finally {
      setDetailLoading(false);
    }
  };

  // UPDATE CUSTOMER STATUS
  const handleStatusChange = async (customer) => {
    try {
      setUpdatingId(customer._id);

      const response = await updateCustomerStatus(
        customer._id,
        !customer.isActive
      );

      message.success(
        response.message || "Mijoz statusi yangilandi."
      );

      await fetchCustomers();

      if (selectedCustomer?._id === customer._id) {
        setSelectedCustomer(response.customer);
      }
    } catch (error) {
      message.error(
        error.response?.data?.message ||
        "Statusni o'zgartirishda xatolik."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // TABLE COLUMNS
  const columns = [
    {
      title: "MIJOZ",
      key: "customer",
      render: (_, record) => (
        <div className="customer-table-user">
          <Avatar
            size={42}
            icon={<UserOutlined />}
            className="customer-table-avatar"
          />

          <div>
            <strong>{record.fullName}</strong>
            <span>{record.email}</span>
          </div>
        </div>
      ),
    },
    {
      title: "TELEFON",
      dataIndex: "phone",
      key: "phone",
    },
    {
      title: "EMAIL",
      key: "emailVerified",
      render: (_, record) => (
        <Tag color={record.isEmailVerified ? "success" : "warning"}>
          {record.isEmailVerified ? "Tasdiqlangan" : "Tasdiqlanmagan"}
        </Tag>
      ),
    },
    {
      title: "STATUS",
      key: "status",
      render: (_, record) => (
        <Tag color={record.isActive ? "success" : "error"}>
          {record.isActive ? "Faol" : "Bloklangan"}
        </Tag>
      ),
    },
    {
      title: "RO'YXATDAN O'TGAN",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (date) => formatDate(date),
    },
    {
      title: "AMALLAR",
      key: "actions",
      render: (_, record) => (
        <Space>
          <Button
            type="text"
            icon={<EyeOutlined />}
            onClick={() => openCustomerDetails(record._id)}
          />

          <Popconfirm
            title={
              record.isActive
                ? "Mijozni bloklaysizmi?"
                : "Mijozni faollashtirasizmi?"
            }
            description="Bu amal mijozning tizimga kirishiga ta'sir qiladi."
            onConfirm={() => handleStatusChange(record)}
            okText="Ha"
            cancelText="Yo'q"
          >
            <Button
              type="text"
              danger={record.isActive}
              loading={updatingId === record._id}
              icon={
                record.isActive
                  ? <StopOutlined />
                  : <CheckCircleOutlined />
              }
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="admin-customers">

      {/* HEADER */}
      <div className="admin-customers-header">
        <div>
          <h1>Mijozlar</h1>
          <p>Do'koningiz mijozlarini boshqaring.</p>
        </div>

        <Button
          icon={<ReloadOutlined />}
          onClick={fetchCustomers}
          loading={loading}
        >
          Yangilash
        </Button>
      </div>

      {/* STATISTICS */}
      <div className="customers-summary">
        <div className="customers-summary-card">
          <div className="customers-summary-icon">
            <UserOutlined />
          </div>

          <div>
            <span>Jami mijozlar</span>
            <h2>{pagination.total}</h2>
          </div>
        </div>
      </div>

      {/* TOOLBAR */}
      <div className="customers-toolbar">
        <Input
          prefix={<SearchOutlined />}
          placeholder="Ism, email yoki telefon orqali qidirish..."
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
            { value: "all", label: "Barcha mijozlar" },
            { value: "active", label: "Faol mijozlar" },
            { value: "blocked", label: "Bloklangan mijozlar" },
          ]}
        />
      </div>

      {/* TABLE */}
      <div className="customers-table-container">
        <Table
          rowKey="_id"
          columns={columns}
          dataSource={customers}
          loading={loading}
          locale={{
            emptyText: (
              <Empty description="Mijozlar topilmadi" />
            ),
          }}
          pagination={{
            current: page,
            pageSize: 10,
            total: pagination.total,
            showSizeChanger: false,
            onChange: (current) => setPage(current),
            showTotal: (total) => `Jami ${total} ta mijoz`,
          }}
          scroll={{ x: 1000 }}
        />
      </div>

      {/* CUSTOMER DETAILS MODAL */}
      <Modal
        title="Mijoz ma'lumotlari"
        open={modalOpen}
        onCancel={() => {
          setModalOpen(false);
          setSelectedCustomer(null);
        }}
        footer={[
          <Button
            key="close"
            onClick={() => setModalOpen(false)}
          >
            Yopish
          </Button>,
        ]}
        width={650}
        destroyOnHidden
      >
        {detailLoading ? (
          <div className="customer-modal-loading">
            Yuklanmoqda...
          </div>
        ) : selectedCustomer ? (
          <div className="customer-modal-content">

            <div className="customer-modal-profile">
              <Avatar
                size={72}
                icon={<UserOutlined />}
              />

              <div>
                <h2>{selectedCustomer.fullName}</h2>
                <p>{selectedCustomer.email}</p>

                <Tag color={selectedCustomer.isActive ? "success" : "error"}>
                  {selectedCustomer.isActive ? "Faol" : "Bloklangan"}
                </Tag>
              </div>
            </div>

            <Descriptions
              bordered
              column={1}
              size="middle"
            >
              <Descriptions.Item label="To'liq ism">
                {selectedCustomer.fullName}
              </Descriptions.Item>

              <Descriptions.Item label="Email">
                {selectedCustomer.email}
              </Descriptions.Item>

              <Descriptions.Item label="Telefon">
                {selectedCustomer.phone}
              </Descriptions.Item>

              <Descriptions.Item label="Email holati">
                <Tag
                  color={
                    selectedCustomer.isEmailVerified
                      ? "success"
                      : "warning"
                  }
                >
                  {selectedCustomer.isEmailVerified
                    ? "Tasdiqlangan"
                    : "Tasdiqlanmagan"}
                </Tag>
              </Descriptions.Item>

              <Descriptions.Item label="Hisob holati">
                <Tag
                  color={
                    selectedCustomer.isActive
                      ? "success"
                      : "error"
                  }
                >
                  {selectedCustomer.isActive
                    ? "Faol"
                    : "Bloklangan"}
                </Tag>
              </Descriptions.Item>

              <Descriptions.Item label="Ro'yxatdan o'tgan">
                {formatDate(selectedCustomer.createdAt)}
              </Descriptions.Item>

              <Descriptions.Item label="Oxirgi kirish">
                {formatDate(selectedCustomer.lastLogin)}
              </Descriptions.Item>
            </Descriptions>

            <Button
              block
              danger={selectedCustomer.isActive}
              type="primary"
              loading={updatingId === selectedCustomer._id}
              onClick={() => handleStatusChange(selectedCustomer)}
              icon={
                selectedCustomer.isActive
                  ? <StopOutlined />
                  : <CheckCircleOutlined />
              }
            >
              {selectedCustomer.isActive
                ? "Mijozni bloklash"
                : "Mijozni faollashtirish"}
            </Button>

          </div>
        ) : null}
      </Modal>

    </div>
  );
}

export default AdminCustomers;
