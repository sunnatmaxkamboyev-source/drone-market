import { useEffect, useState } from "react";
import {
  Card,
  Col,
  Row,
  Statistic,
  Table,
  Tag,
  Spin,
  Alert,
  Empty,
} from "antd";

import {
  ShoppingOutlined,
  AppstoreOutlined,
  ShoppingCartOutlined,
  DollarOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
} from "@ant-design/icons";

import { getDashboardStats } from "../../api/adminApi";
import "./AdminDashboard.css";

const formatPrice = (value) => {
  return new Intl.NumberFormat("uz-UZ").format(value) + " so'm";
};

const statusConfig = {
  pending: { label: "Kutilmoqda", color: "orange" },
  confirmed: { label: "Tasdiqlangan", color: "blue" },
  processing: { label: "Tayyorlanmoqda", color: "processing" },
  shipped: { label: "Yetkazilmoqda", color: "cyan" },
  delivered: { label: "Yetkazilgan", color: "green" },
  cancelled: { label: "Bekor qilingan", color: "red" },
};

function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await getDashboardStats();

        setData(result);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Dashboard ma'lumotlarini yuklashda xatolik."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="dashboard-loading">
        <Spin size="large" />
        <p>Dashboard yuklanmoqda...</p>
      </div>
    );
  }

  if (error) {
    return (
      <Alert
        message="Xatolik"
        description={error}
        type="error"
        showIcon
      />
    );
  }

  if (!data?.stats) {
    return <Empty description="Dashboard ma'lumotlari topilmadi" />;
  }

  const stats = data.stats;

  const statisticCards = [
    {
      title: "Jami mahsulotlar",
      value: stats.totalProducts,
      description: `${stats.activeProducts} ta faol mahsulot`,
      icon: <ShoppingOutlined />,
      className: "products-card",
    },
    {
      title: "Kategoriyalar",
      value: stats.totalCategories,
      description: `${stats.activeCategories} ta faol kategoriya`,
      icon: <AppstoreOutlined />,
      className: "categories-card",
    },
    {
      title: "Jami buyurtmalar",
      value: stats.totalOrders,
      description: `${stats.pendingOrders} ta kutilmoqda`,
      icon: <ShoppingCartOutlined />,
      className: "orders-card",
    },
    {
      title: "Buyurtmalar qiymati",
      value: stats.totalOrderValue,
      formatter: (value) => formatPrice(Number(value)),
      description: "Bekor qilinmagan buyurtmalar",
      icon: <DollarOutlined />,
      className: "revenue-card",
    },
  ];

  const orderColumns = [
    {
      title: "Mijoz",
      dataIndex: "fullName",
      key: "fullName",
    },
    {
      title: "Mahsulotlar soni",
      dataIndex: "itemsCount",
      key: "itemsCount",
      render: (value) => `${value} ta`,
    },
    {
      title: "Buyurtma qiymati",
      dataIndex: "totalPrice",
      key: "totalPrice",
      render: (value) => formatPrice(value),
    },
    {
      title: "Holati",
      dataIndex: "status",
      key: "status",
      render: (status) => {
        const config = statusConfig[status] || {
          label: status,
          color: "default",
        };

        return <Tag color={config.color}>{config.label}</Tag>;
      },
    },
    {
      title: "Sana",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (date) =>
        new Date(date).toLocaleDateString("uz-UZ"),
    },
  ];

  return (
    <div className="admin-dashboard">
      <div className="dashboard-heading">
        <div>
          <h1>Dashboard</h1>
          <p>Drone Market do'koningizning umumiy statistikasi.</p>
        </div>
      </div>

      <Row gutter={[20, 20]} className="dashboard-stats">
        {statisticCards.map((card) => (
          <Col xs={24} sm={12} xl={6} key={card.title}>
            <Card className={`dashboard-stat-card ${card.className}`}>
              <div className="stat-card-top">
                <span className="stat-icon">{card.icon}</span>
              </div>

              <Statistic
                title={card.title}
                value={card.value}
                formatter={card.formatter}
              />

              <p className="stat-description">
                {card.description}
              </p>
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[20, 20]} className="dashboard-status-row">
        <Col xs={24} md={8}>
          <Card className="status-card">
            <div className="status-card-content">
              <ClockCircleOutlined className="status-icon pending-icon" />
              <div>
                <p>Kutilayotgan</p>
                <h2>{stats.pendingOrders}</h2>
              </div>
            </div>
          </Card>
        </Col>

        <Col xs={24} md={8}>
          <Card className="status-card">
            <div className="status-card-content">
              <ShoppingCartOutlined className="status-icon processing-icon" />
              <div>
                <p>Jarayonda</p>
                <h2>
                  {stats.confirmedOrders +
                    stats.processingOrders +
                    stats.shippedOrders}
                </h2>
              </div>
            </div>
          </Card>
        </Col>

        <Col xs={24} md={8}>
          <Card className="status-card">
            <div className="status-card-content">
              <CheckCircleOutlined className="status-icon delivered-icon" />
              <div>
                <p>Yetkazilgan</p>
                <h2>{stats.deliveredOrders}</h2>
              </div>
            </div>
          </Card>
        </Col>
      </Row>

      <Card className="dashboard-table-card">
        <div className="table-heading">
          <div>
            <h2>So'nggi buyurtmalar</h2>
            <p>Do'konga kelib tushgan oxirgi 5 ta buyurtma.</p>
          </div>
        </div>

        <Table
          columns={orderColumns}
          dataSource={data.recentOrders || []}
          rowKey="_id"
          pagination={false}
          scroll={{ x: 650 }}
          locale={{
            emptyText: "Hozircha buyurtmalar mavjud emas",
          }}
        />
      </Card>
    </div>
  );
}

export default AdminDashboard;
