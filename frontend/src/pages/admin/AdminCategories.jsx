
import { useEffect, useState } from "react";

import {
  Table,
  Button,
  Input,
  Modal,
  Form,
  InputNumber,
  Switch,
  Space,
  Tag,
  Popconfirm,
  Empty,
  message,
} from "antd";

import {
  PlusOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  ReloadOutlined,
} from "@ant-design/icons";

import {
  getAdminCategories,
  createCategory,
  updateCategory,
  toggleCategoryStatus,
  deleteCategory,
} from "../../api/categoryApi";

import "./AdminCategories.css";

function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [saving, setSaving] = useState(false);

  const [form] = Form.useForm();

  // Kategoriyalarni olish
  const fetchCategories = async () => {
    try {
      setLoading(true);

      const result = await getAdminCategories();

      setCategories(result.categories || []);
    } catch (error) {
      message.error(
        error.response?.data?.message ||
          "Kategoriyalarni yuklashda xatolik."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // Modalni ochish
  const openModal = (category = null) => {
    setEditingCategory(category);

    if (category) {
      form.setFieldsValue({
        name: category.name,
        slug: category.slug,
        description: category.description,
        icon: category.icon,
        order: category.order,
        isActive: category.isActive,
      });
    } else {
      form.resetFields();

      form.setFieldsValue({
        order: 0,
        isActive: true,
      });
    }

    setModalOpen(true);
  };

  // Modalni yopish
  const closeModal = () => {
    setModalOpen(false);
    setEditingCategory(null);
    form.resetFields();
  };

  // Kategoriya yaratish yoki yangilash
  const handleSubmit = async (values) => {
    try {
      setSaving(true);

      const data = {
        name: values.name,
        slug: values.slug?.trim() || "",
        description: values.description || "",
        icon: values.icon || "",
        order: values.order ?? 0,
        isActive: values.isActive ?? true,
      };

      if (editingCategory) {
        await updateCategory(editingCategory._id, data);

        message.success("Kategoriya muvaffaqiyatli yangilandi.");
      } else {
        await createCategory(data);

        message.success("Yangi kategoriya qo‘shildi.");
      }

      closeModal();

      await fetchCategories();
    } catch (error) {
      message.error(
        error.response?.data?.message ||
          "Kategoriyani saqlashda xatolik."
      );
    } finally {
      setSaving(false);
    }
  };

  // Kategoriya holatini almashtirish
  const handleStatusChange = async (id) => {
    try {
      await toggleCategoryStatus(id);

      message.success("Kategoriya holati o‘zgartirildi.");

      await fetchCategories();
    } catch (error) {
      message.error(
        error.response?.data?.message ||
          "Holatni o‘zgartirishda xatolik."
      );
    }
  };

  // Kategoriyani o‘chirish
  const handleDelete = async (id) => {
    try {
      await deleteCategory(id);

      message.success("Kategoriya o‘chirildi.");

      await fetchCategories();
    } catch (error) {
      message.error(
        error.response?.data?.message ||
          "Kategoriyani o‘chirishda xatolik."
      );
    }
  };

  // Qidiruv
  const filteredCategories = categories.filter((category) => {
    const query = search.toLowerCase();

    return (
      category.name?.toLowerCase().includes(query) ||
      category.slug?.toLowerCase().includes(query)
    );
  });

  // Jadval ustunlari
  const columns = [
    {
      title: "№",
      key: "number",
      width: 65,
      render: (_, __, index) => index + 1,
    },
    {
      title: "Kategoriya nomi",
      dataIndex: "name",
      key: "name",
      render: (name) => (
        <span className="category-table-name">{name}</span>
      ),
    },
    {
      title: "Slug",
      dataIndex: "slug",
      key: "slug",
      render: (slug) => (
        <Tag color="blue">{slug}</Tag>
      ),
    },
    {
      title: "Tavsif",
      dataIndex: "description",
      key: "description",
      render: (description) => description || "—",
    },
    {
      title: "Icon",
      dataIndex: "icon",
      key: "icon",
      render: (icon) => icon || "—",
    },
    {
      title: "Tartib",
      dataIndex: "order",
      key: "order",
      width: 90,
    },
    {
      title: "Holati",
      dataIndex: "isActive",
      key: "isActive",
      render: (isActive, record) => (
        <Switch
          checked={isActive}
          onChange={() => handleStatusChange(record._id)}
          checkedChildren="Faol"
          unCheckedChildren="Nofaol"
        />
      ),
    },
    {
      title: "Amallar",
      key: "actions",
      width: 120,
      render: (_, record) => (
        <Space>
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => openModal(record)}
          />

          <Popconfirm
            title="Kategoriyani o‘chirish"
            description="Bu kategoriyani butunlay o‘chirmoqchimisiz?"
            onConfirm={() => handleDelete(record._id)}
            okText="Ha"
            cancelText="Yo‘q"
          >
            <Button
              danger
              type="text"
              icon={<DeleteOutlined />}
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="admin-categories">
      <div className="categories-heading">
        <div>
          <h1>Kategoriyalar</h1>
          <p>Do‘kon kategoriyalarini boshqaring.</p>
        </div>

        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => openModal()}
          className="add-category-btn"
        >
          Kategoriya qo‘shish
        </Button>
      </div>

      <div className="categories-toolbar">
        <Input
          prefix={<SearchOutlined />}
          placeholder="Kategoriya qidirish..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          allowClear
        />

        <Button
          icon={<ReloadOutlined />}
          onClick={fetchCategories}
          loading={loading}
        >
          Yangilash
        </Button>
      </div>

      <div className="categories-table-wrapper">
        <Table
          columns={columns}
          dataSource={filteredCategories}
          rowKey="_id"
          loading={loading}
          pagination={{
            pageSize: 8,
            showSizeChanger: true,
            pageSizeOptions: ["8", "16", "32"],
          }}
          scroll={{ x: 900 }}
          locale={{
            emptyText: (
              <Empty description="Kategoriyalar topilmadi" />
            ),
          }}
        />
      </div>

      <Modal
        title={
          editingCategory
            ? "Kategoriyani tahrirlash"
            : "Yangi kategoriya qo‘shish"
        }
        open={modalOpen}
        onCancel={closeModal}
        footer={null}
        destroyOnHidden
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          className="category-form"
        >
          <Form.Item
            label="Kategoriya nomi"
            name="name"
            rules={[
              {
                required: true,
                message: "Kategoriya nomini kiriting.",
              },
              {
                max: 100,
                message: "Nom 100 belgidan oshmasligi kerak.",
              },
            ]}
          >
            <Input placeholder="Masalan: Professional dronlar" />
          </Form.Item>

          <Form.Item
            label="Slug"
            name="slug"
            extra="Bo‘sh qoldirsangiz, nomidan avtomatik yaratiladi."
          >
            <Input placeholder="professional-dronlar" />
          </Form.Item>

          <Form.Item
            label="Tavsif"
            name="description"
          >
            <Input.TextArea
              rows={3}
              maxLength={300}
              showCount
              placeholder="Kategoriya haqida qisqacha ma'lumot..."
            />
          </Form.Item>

          <Form.Item
            label="Icon"
            name="icon"
            extra="Masalan: 🚁 yoki boshqa emoji."
          >
            <Input placeholder="🚁" />
          </Form.Item>

          <div className="category-form-row">
            <Form.Item
              label="Tartib raqami"
              name="order"
              className="category-form-half"
            >
              <InputNumber
                min={0}
                precision={0}
                className="full-width"
              />
            </Form.Item>

            <Form.Item
              label="Faol kategoriya"
              name="isActive"
              valuePropName="checked"
            >
              <Switch />
            </Form.Item>
          </div>

          <div className="category-form-actions">
            <Button onClick={closeModal}>
              Bekor qilish
            </Button>

            <Button
              type="primary"
              htmlType="submit"
              loading={saving}
            >
              {editingCategory ? "Saqlash" : "Kategoriya qo‘shish"}
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
}

export default AdminCategories;
