import mongoose from "mongoose";
import Product from "../models/Product.js";

// ==========================================
// PUBLIC: BARCHA FAOL MAHSULOTLAR
// ==========================================

export const getProducts = async (req, res) => {
  try {
    const products = await Product.find({
      isActive: true,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Mahsulotlarni olishda xatolik",
    });
  }
};

// ==========================================
// PUBLIC: MASHHUR MAHSULOTLAR
// ==========================================

export const getFeaturedProducts = async (req, res) => {
  try {
    const products = await Product.find({
      isFeatured: true,
      isActive: true,
    })
      .sort({ createdAt: -1 })
      .limit(8);

    res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Mashhur mahsulotlarni olishda xatolik",
    });
  }
};

// ==========================================
// PUBLIC: BITTA MAHSULOT
// ==========================================

export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Mahsulot ID formati noto‘g‘ri",
      });
    }

    const product = await Product.findOne({
      _id: id,
      isActive: true,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Mahsulot topilmadi",
      });
    }

    res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Mahsulotni olishda server xatoligi",
    });
  }
};

// ==========================================
// ADMIN: BARCHA MAHSULOTLAR
// ==========================================

export const getAdminProducts = async (req, res) => {
  try {
    const products = await Product.find().sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Admin mahsulotlarini olishda xatolik",
    });
  }
};

// ==========================================
// ADMIN: YANGI MAHSULOT QO‘SHISH
// ==========================================

export const createProduct = async (req, res) => {
  try {
    const {
      name,
      category,
      price,
      oldPrice,
      image,
      rating,
      badge,
      isFeatured,
      isActive,
    } = req.body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof category !== "string" ||
      !category.trim() ||
      typeof image !== "string" ||
      !image.trim() ||
      price === undefined ||
      price === null ||
      price === ""
    ) {
      return res.status(400).json({
        success: false,
        message: "Majburiy maydonlarni to‘ldiring.",
      });
    }

    const parsedPrice = Number(price);

    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      return res.status(400).json({
        success: false,
        message: "Mahsulot narxi noto‘g‘ri.",
      });
    }

    let parsedOldPrice = null;

    if (oldPrice !== undefined && oldPrice !== null && oldPrice !== "") {
      parsedOldPrice = Number(oldPrice);

      if (!Number.isFinite(parsedOldPrice) || parsedOldPrice < 0) {
        return res.status(400).json({
          success: false,
          message: "Eski narx noto‘g‘ri.",
        });
      }
    }

    const product = await Product.create({
      name: name.trim(),
      category: category.trim(),
      price: parsedPrice,
      oldPrice: parsedOldPrice,
      image: image.trim(),
      rating: rating ?? 0,
      badge: badge || null,
      isFeatured: isFeatured ?? false,
      isActive: isActive ?? true,
    });

    res.status(201).json({
      success: true,
      message: "Mahsulot muvaffaqiyatli qo‘shildi.",
      product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Mahsulot qo‘shishda xatolik.",
      error: error.message,
    });
  }
};

// ==========================================
// ADMIN: MAHSULOTNI TAHRIRLASH
// ==========================================

export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Mahsulot ID formati noto‘g‘ri.",
      });
    }

    const allowedFields = [
      "name",
      "category",
      "price",
      "oldPrice",
      "image",
      "rating",
      "badge",
      "isFeatured",
      "isActive",
    ];

    const updateData = {};

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updateData[field] = req.body[field];
      }
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Tahrirlash uchun ma'lumot yuborilmadi.",
      });
    }

    if (
      updateData.name !== undefined &&
      (typeof updateData.name !== "string" || !updateData.name.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Mahsulot nomi noto‘g‘ri.",
      });
    }

    if (
      updateData.category !== undefined &&
      (typeof updateData.category !== "string" ||
        !updateData.category.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Kategoriya nomi noto‘g‘ri.",
      });
    }

    if (updateData.image !== undefined) {
      if (
        typeof updateData.image !== "string" ||
        !updateData.image.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Mahsulot rasmi noto‘g‘ri.",
        });
      }
    }

    if (updateData.name !== undefined) {
      updateData.name = updateData.name.trim();
    }

    if (updateData.category !== undefined) {
      updateData.category = updateData.category.trim();
    }

    if (updateData.image !== undefined) {
      updateData.image = updateData.image.trim();
    }

    if (updateData.price !== undefined) {
      updateData.price = Number(updateData.price);

      if (
        !Number.isFinite(updateData.price) ||
        updateData.price < 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Mahsulot narxi noto‘g‘ri.",
        });
      }
    }

    if (updateData.oldPrice !== undefined) {
      if (updateData.oldPrice === null || updateData.oldPrice === "") {
        updateData.oldPrice = null;
      } else {
        updateData.oldPrice = Number(updateData.oldPrice);

        if (
          !Number.isFinite(updateData.oldPrice) ||
          updateData.oldPrice < 0
        ) {
          return res.status(400).json({
            success: false,
            message: "Eski narx noto‘g‘ri.",
          });
        }
      }
    }

    const product = await Product.findByIdAndUpdate(
      id,
      updateData,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Mahsulot topilmadi.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Mahsulot muvaffaqiyatli yangilandi.",
      product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Mahsulotni tahrirlashda xatolik.",
      error: error.message,
    });
  }
};

// ==========================================
// ADMIN: FAOL / NOFAOL HOLATINI O‘ZGARTIRISH
// ==========================================

export const toggleProductStatus = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Mahsulot ID formati noto‘g‘ri.",
      });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Mahsulot topilmadi.",
      });
    }

    product.isActive = !product.isActive;

    await product.save();

    res.status(200).json({
      success: true,
      message: product.isActive
        ? "Mahsulot faollashtirildi."
        : "Mahsulot nofaol qilindi.",
      product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Mahsulot holatini o‘zgartirishda xatolik.",
    });
  }
};

// ==========================================
// ADMIN: MAHSULOTNI O‘CHIRISH
// ==========================================

export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Mahsulot ID formati noto‘g‘ri.",
      });
    }

    const product = await Product.findByIdAndDelete(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Mahsulot topilmadi.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Mahsulot muvaffaqiyatli o‘chirildi.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Mahsulotni o‘chirishda xatolik.",
    });
  }
};
