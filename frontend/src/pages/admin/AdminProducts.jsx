
import { useEffect, useState } from "react";
import {
  Table,
  Button,
  Input,
  Modal,
  Form,
  InputNumber,
  Switch,
  Tag,
  Image,
  Space,
  Popconfirm,
  message,
  Empty,
  Upload,
} from "antd";

import {
  PlusOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  ReloadOutlined,
  UploadOutlined,
} from "@ant-design/icons";

import {
  getAdminProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  toggleProductStatus,
  uploadProductImage,
} from "../../api/productApi";

import "./AdminProducts.css";

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [saving, setSaving] = useState(false);
  const [imageFileList, setImageFileList] = useState([]);
  const [uploading, setUploading] = useState(false);

  const [form] = Form.useForm();

  // Mahsulotlarni yuklash
  const fetchProducts = async () => {
    try {
      setLoading(true);

      const result = await getAdminProducts();

      setProducts(result.products || []);
    } catch (error) {
      message.error(
        error.response?.data?.message ||
          "Mahsulotlarni yuklashda xatolik."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Modalni ochish
  const openModal = (product = null) => {
    setEditingProduct(product);

    if (product) {
      form.setFieldsValue({
        name: product.name,
        category: product.category,
        price: product.price,
        oldPrice: product.oldPrice,
        image: product.image,
        rating: product.rating,
        badge: product.badge,
        isFeatured: product.isFeatured,
        isActive: product.isActive,
      });

      setImageFileList([
        {
          uid: "-1",
          name: "Mahsulot rasmi",
          status: "done",
          url: product.image,
        },
      ]);
    } else {
      form.resetFields();
      setImageFileList([]);

      form.setFieldsValue({
        rating: 0,
        isFeatured: false,
        isActive: true,
      });
    }

    setModalOpen(true);
  };

  // Modalni yopish
  const closeModal = () => {
    setModalOpen(false);
    setEditingProduct(null);
    setImageFileList([]);
    form.resetFields();
  };

  // Rasm formatini va hajmini tekshirish
  const beforeImageUpload = (file) => {
    const isAllowedType = [
      "image/jpeg",
      "image/png",
    ].includes(file.type);

    if (!isAllowedType) {
      message.error("Faqat JPG va PNG rasmlar qabul qilinadi.");
      return Upload.LIST_IGNORE;
    }

    const isAllowedSize = file.size <= 5 * 1024 * 1024;

    if (!isAllowedSize) {
      message.error("Rasm hajmi 5 MB dan oshmasligi kerak.");
      return Upload.LIST_IGNORE;
    }

    return true;
  };

  // Rasmni serverga yuklash
  const handleImageUpload = async ({
    file,
    onSuccess,
    onError,
  }) => {
    try {
      setUploading(true);

      const result = await uploadProductImage(file);

      if (!result.success || !result.image) {
        throw new Error("Server rasm manzilini qaytarmadi.");
      }

      form.setFieldValue("image", result.image);

      setImageFileList([
        {
          uid: file.uid,
          name: file.name,
          status: "done",
          url: result.image,
        },
      ]);

      message.success("Rasm muvaffaqiyatli yuklandi.");

      onSuccess(result);
    } catch (error) {
      message.error(
        error.response?.data?.message ||
          error.message ||
          "Rasmni yuklashda xatolik."
      );

      onError(error);
    } finally {
      setUploading(false);
    }
  };

  // Rasmni olib tashlash
  const handleImageRemove = () => {
    form.setFieldValue("image", "");
    setImageFileList([]);
    return true;
  };

  // Mahsulot saqlash
  const handleSubmit = async (values) => {
    try {
      if (uploading) {
        message.warning("Rasm yuklanishini kuting.");
        return;
      }

      setSaving(true);

      if (editingProduct) {
        await updateProduct(editingProduct._id, values);
        message.success("Mahsulot muvaffaqiyatli yangilandi.");
      } else {
        await createProduct(values);
        message.success("Yangi mahsulot qo‘shildi.");
      }

      closeModal();
      await fetchProducts();
    } catch (error) {
      message.error(
        error.response?.data?.message ||
          "Mahsulotni saqlashda xatolik."
      );
    } finally {
      setSaving(false);
    }
  };

  // Mahsulot o'chirish
  const handleDelete = async (id) => {
    try {
      await deleteProduct(id);

      message.success("Mahsulot o‘chirildi.");

      await fetchProducts();
    } catch (error) {
      message.error(
        error.response?.data?.message ||
          "Mahsulotni o‘chirishda xatolik."
      );
    }
  };

  // Faollik holatini almashtirish
  const handleStatusChange = async (id) => {
    try {
      await toggleProductStatus(id);

      message.success("Mahsulot holati yangilandi.");

      await fetchProducts();
    } catch (error) {
      message.error(
        error.response?.data?.message ||
          "Holatni o‘zgartirishda xatolik."
      );
    }
  };

  // Qidiruv
  const filteredProducts = products.filter((product) => {
    const query = search.toLowerCase();

    return (
      product.name.toLowerCase().includes(query) ||
      product.category.toLowerCase().includes(query)
    );
  });

  // Jadval ustunlari
  const columns = [
    {
      title: "Rasm",
      dataIndex: "image",
      key: "image",
      width: 90,
      render: (image) => (
        <Image
          src={image}
          width={55}
          height={55}
          style={{
            objectFit: "contain",
            borderRadius: 8,
          }}
          fallback="https://placehold.co/100x100?text=No+Image"
        />
      ),
    },
    {
      title: "Mahsulot nomi",
      dataIndex: "name",
      key: "name",
      render: (name) => (
        <span className="product-table-name">{name}</span>
      ),
    },
    {
      title: "Kategoriya",
      dataIndex: "category",
      key: "category",
    },
    {
      title: "Narxi",
      dataIndex: "price",
      key: "price",
      render: (price) =>
        `${new Intl.NumberFormat("uz-UZ").format(price)} so'm`,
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
      title: "Mashhur",
      dataIndex: "isFeatured",
      key: "isFeatured",
      render: (value) =>
        value ? (
          <Tag color="gold">Mashhur</Tag>
        ) : (
          <Tag>Oddiy</Tag>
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
            title="Mahsulotni o‘chirish"
            description="Bu mahsulotni butunlay o‘chirmoqchimisiz?"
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
    <div className="admin-products">
      <div className="products-heading">
        <div>
          <h1>Mahsulotlar</h1>
          <p>Do‘koningiz mahsulotlarini boshqaring.</p>
        </div>

        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => openModal()}
          className="add-product-btn"
        >
          Mahsulot qo‘shish
        </Button>
      </div>

      <div className="products-toolbar">
        <Input
          prefix={<SearchOutlined />}
          placeholder="Mahsulot yoki kategoriya qidirish..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          allowClear
        />

        <Button
          icon={<ReloadOutlined />}
          onClick={fetchProducts}
          loading={loading}
        >
          Yangilash
        </Button>
      </div>

      <div className="products-table-wrapper">
        <Table
          columns={columns}
          dataSource={filteredProducts}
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
              <Empty description="Mahsulotlar topilmadi" />
            ),
          }}
        />
      </div>

      <Modal
        title={
          editingProduct
            ? "Mahsulotni tahrirlash"
            : "Yangi mahsulot qo‘shish"
        }
        open={modalOpen}
        onCancel={closeModal}
        footer={null}
        destroyOnHidden
        width={650}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          className="product-form"
        >
          <Form.Item
            label="Mahsulot nomi"
            name="name"
            rules={[
              {
                required: true,
                message: "Mahsulot nomini kiriting.",
              },
              {
                max: 100,
                message: "Nom 100 belgidan oshmasligi kerak.",
              },
            ]}
          >
            <Input placeholder="Masalan: DJI Mavic 3 Pro" />
          </Form.Item>

          <Form.Item
            label="Kategoriya"
            name="category"
            rules={[
              {
                required: true,
                message: "Kategoriyani kiriting.",
              },
            ]}
          >
            <Input placeholder="Masalan: Professional dronlar" />
          </Form.Item>

          <div className="product-form-row">
            <Form.Item
              label="Narxi (so‘m)"
              name="price"
              rules={[
                {
                  required: true,
                  message: "Narxni kiriting.",
                },
              ]}
              className="product-form-half"
            >
              <InputNumber
                min={0}
                precision={0}
                className="full-width"
                placeholder="24500000"
              />
            </Form.Item>

            <Form.Item
              label="Eski narxi (so‘m)"
              name="oldPrice"
              className="product-form-half"
            >
              <InputNumber
                min={0}
                precision={0}
                className="full-width"
                placeholder="Ixtiyoriy"
              />
            </Form.Item>
          </div>

          {/* Rasm manzili form ichida saqlanadi */}
          <Form.Item
            name="image"
            hidden
            rules={[
              {
                required: true,
                message: "Mahsulot rasmini yuklang.",
              },
            ]}
          >
            <Input />
          </Form.Item>

          {/* Rasm yuklash maydoni */}
          <Form.Item
            label="Mahsulot rasmi (JPG yoki PNG)"
            required
          >
            <Upload
              accept=".jpg,.jpeg,.png,image/jpeg,image/png"
              listType="picture-card"
              fileList={imageFileList}
              maxCount={1}
              beforeUpload={beforeImageUpload}
              customRequest={handleImageUpload}
              onRemove={handleImageRemove}
            >
              {imageFileList.length < 1 && (
                <div>
                  <UploadOutlined />
                  <div style={{ marginTop: 8 }}>
                    Rasm tanlash
                  </div>
                </div>
              )}
            </Upload>

            <div style={{ color: "#888", fontSize: 12 }}>
              Maksimal hajm: 5 MB.
            </div>
          </Form.Item>

          <div className="product-form-row">
            <Form.Item
              label="Reyting"
              name="rating"
              className="product-form-half"
            >
              <InputNumber
                min={0}
                max={5}
                step={0.1}
                className="full-width"
              />
            </Form.Item>

            <Form.Item
              label="Badge"
              name="badge"
              className="product-form-half"
            >
              <Input placeholder="Masalan: NEW yoki SALE" />
            </Form.Item>
          </div>

          <div className="product-form-row">
            <Form.Item
              label="Mashhur mahsulot"
              name="isFeatured"
              valuePropName="checked"
            >
              <Switch />
            </Form.Item>

            <Form.Item
              label="Faol mahsulot"
              name="isActive"
              valuePropName="checked"
            >
              <Switch />
            </Form.Item>
          </div>

          <div className="product-form-actions">
            <Button onClick={closeModal}>
              Bekor qilish
            </Button>

            <Button
              type="primary"
              htmlType="submit"
              loading={saving}
              disabled={uploading}
            >
              {editingProduct ? "Saqlash" : "Mahsulot qo‘shish"}
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
}

export default AdminProducts;
