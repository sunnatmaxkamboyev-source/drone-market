
import mongoose from "mongoose";

import Order from "../models/Order.js";
import Product from "../models/Product.js";

const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

// BUYURTMA YARATISH
export const createOrder = async (req, res) => {
  try {
    const { fullName, phone, address, comment, items } = req.body;

    if (
      typeof fullName !== "string" ||
      typeof phone !== "string" ||
      typeof address !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Ism, telefon va manzil majburiy.",
      });
    }

    const cleanName = fullName.trim();
    const cleanPhone = phone.trim();
    const cleanAddress = address.trim();

    if (cleanName.length < 3 || cleanName.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Ism uzunligi 3 dan 100 belgigacha bo'lishi kerak.",
      });
    }

    if (cleanPhone.length < 7 || cleanPhone.length > 20) {
      return res.status(400).json({
        success: false,
        message: "Telefon raqami noto'g'ri.",
      });
    }

    if (
      cleanAddress.length < 10 ||
      cleanAddress.length > 500
    ) {
      return res.status(400).json({
        success: false,
        message: "Manzil 10 dan 500 belgigacha bo'lishi kerak.",
      });
    }

    if (
      comment !== undefined &&
      (typeof comment !== "string" || comment.length > 500)
    ) {
      return res.status(400).json({
        success: false,
        message: "Izoh 500 belgidan oshmasligi kerak.",
      });
    }

    if (
      !Array.isArray(items) ||
      items.length === 0 ||
      items.length > 50
    ) {
      return res.status(400).json({
        success: false,
        message: "Buyurtmada 1 dan 50 tagacha mahsulot bo'lishi kerak.",
      });
    }

    const productQuantities = new Map();

    for (const item of items) {
      if (
        !item.productId ||
        !mongoose.Types.ObjectId.isValid(item.productId)
      ) {
        return res.status(400).json({
          success: false,
          message: "Mahsulot ID formati noto'g'ri.",
        });
      }

      const quantity = Number(item.quantity);

      if (
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > 100
      ) {
        return res.status(400).json({
          success: false,
          message: "Mahsulot miqdori noto'g'ri.",
        });
      }

      const productId = item.productId.toString();

      if (productQuantities.has(productId)) {
        return res.status(400).json({
          success: false,
          message: "Bir xil mahsulot takroran yuborilgan.",
        });
      }

      productQuantities.set(productId, quantity);
    }

    const productIds = [...productQuantities.keys()];

    const products = await Product.find({
      _id: { $in: productIds },
      isActive: true,
    });

    if (products.length !== productIds.length) {
      return res.status(400).json({
        success: false,
        message: "Ayrim mahsulotlar topilmadi yoki faol emas.",
      });
    }

    const orderItems = products.map((product) => ({
      product: product._id,
      name: product.name,
      image: product.image,
      price: product.price,
      quantity: productQuantities.get(
        product._id.toString()
      ),
    }));

    const totalPrice = orderItems.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );

    const order = await Order.create({
      customer: req.customer?._id || null,
      isHiddenByCustomer: false,
      fullName: cleanName,
      phone: cleanPhone,
      address: cleanAddress,
      comment: comment ? comment.trim() : "",
      items: orderItems,
      totalPrice,
    });

    return res.status(201).json({
      success: true,
      message: "Buyurtma muvaffaqiyatli yaratildi.",
      order: {
        _id: order._id,
        fullName: order.fullName,
        totalPrice: order.totalPrice,
        status: order.status,
        createdAt: order.createdAt,
      },
    });
  } catch (error) {
    console.error("Create order error:", error);

    return res.status(500).json({
      success: false,
      message: "Buyurtma yaratishda server xatoligi.",
    });
  }
};

// MIJOZNING BUYURTMALARI
export const getMyOrders = async (req, res) => {
  try {
    const page = Math.max(
      1,
      Number.parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 10)
    );

    const filter = {
      customer: req.customer._id,
      isHiddenByCustomer: false,
    };

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .select("-__v")
        .lean(),

      Order.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      orders,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get my orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Buyurtmalar tarixini olishda xatolik.",
    });
  }
};

// MIJOZ BUYURTMASINI BEKOR QILISH
export const cancelMyOrder = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Buyurtma ID formati noto'g'ri.",
      });
    }

    const order = await Order.findOneAndUpdate(
      {
        _id: id,
        customer: req.customer._id,
        status: "pending",
        isHiddenByCustomer: false,
      },
      {
        $set: { status: "cancelled" },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!order) {
      return res.status(400).json({
        success: false,
        message:
          "Buyurtma topilmadi yoki uni bekor qilish mumkin emas.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Buyurtma muvaffaqiyatli bekor qilindi.",
      order,
    });
  } catch (error) {
    console.error("Cancel my order error:", error);

    return res.status(500).json({
      success: false,
      message: "Buyurtmani bekor qilishda xatolik.",
    });
  }
};

// MIJOZ BUYURTMASINI TARIXDAN YASHIRISH
export const hideMyOrder = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Buyurtma ID formati noto'g'ri.",
      });
    }

    const order = await Order.findOneAndUpdate(
      {
        _id: id,
        customer: req.customer._id,
        status: "cancelled",
        isHiddenByCustomer: false,
      },
      {
        $set: { isHiddenByCustomer: true },
      },
      {
        new: true,
      }
    );

    if (!order) {
      return res.status(400).json({
        success: false,
        message:
          "Faqat bekor qilingan buyurtmani tarixdan o'chirish mumkin.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Buyurtma profilingiz tarixidan olib tashlandi.",
    });
  } catch (error) {
    console.error("Hide my order error:", error);

    return res.status(500).json({
      success: false,
      message: "Buyurtmani yashirishda xatolik.",
    });
  }
};

// ADMIN: BARCHA BUYURTMALAR
export const getAllOrders = async (req, res) => {
  try {
    const page = Math.max(
      1,
      Number.parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 10)
    );

    const { search, status } = req.query;

    const filter = {};

    if (status && status !== "all") {
      if (!ORDER_STATUSES.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Buyurtma holati noto'g'ri.",
        });
      }

      filter.status = status;
    }

    if (search && typeof search === "string") {
      const safeSearch = search.trim().slice(0, 100);

      if (safeSearch) {
        const escapedSearch = safeSearch.replace(
          /[.*+?^${}()|[\]\\]/g,
          "\\$&"
        );

        const conditions = [
          {
            fullName: {
              $regex: escapedSearch,
              $options: "i",
            },
          },
          {
            phone: {
              $regex: escapedSearch,
              $options: "i",
            },
          },
        ];

        if (mongoose.Types.ObjectId.isValid(safeSearch)) {
          conditions.push({ _id: safeSearch });
        }

        filter.$or = conditions;
      }
    }

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .select("-__v")
        .lean(),

      Order.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      orders,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get all orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Buyurtmalarni olishda server xatoligi.",
    });
  }
};

// ADMIN: BITTA BUYURTMA
export const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Buyurtma ID formati noto'g'ri.",
      });
    }

    const order = await Order.findById(id).select("-__v");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Buyurtma topilmadi.",
      });
    }

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    console.error("Get order error:", error);

    return res.status(500).json({
      success: false,
      message: "Buyurtmani olishda server xatoligi.",
    });
  }
};

// ADMIN: BUYURTMA STATUSINI O'ZGARTIRISH
export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Buyurtma ID formati noto'g'ri.",
      });
    }

    if (!ORDER_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Buyurtma holati noto'g'ri.",
      });
    }

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Buyurtma topilmadi.",
      });
    }

    order.status = status;
    await order.save();

    return res.status(200).json({
      success: true,
      message: "Buyurtma holati yangilandi.",
      order,
    });
  } catch (error) {
    console.error("Update order status error:", error);

    return res.status(500).json({
      success: false,
      message: "Buyurtma holatini yangilashda server xatoligi.",
    });
  }
};
