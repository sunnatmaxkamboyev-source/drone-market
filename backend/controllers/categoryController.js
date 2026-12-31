
import mongoose from "mongoose";
import Category from "../models/Category.js";
import Product from "../models/Product.js";

// Slug yaratish
const createSlug = (text) => {
  return text
    .toLowerCase()
    .trim()
    .replace(/o‘|o'|ó/g, "o")
    .replace(/g‘|g'|ǵ/g, "g")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
};

// Barcha faol kategoriyalarni olish
export const getCategories = async (req, res) => {
  try {
    const categories = await Category.find({
      isActive: true,
    }).sort({
      order: 1,
      name: 1,
    });

    return res.status(200).json({
      success: true,
      count: categories.length,
      categories,
    });
  } catch (error) {
    console.error("Get categories error:", error);

    return res.status(500).json({
      success: false,
      message: "Kategoriyalarni olishda xatolik.",
    });
  }
};

// Admin uchun barcha kategoriyalar
export const getAdminCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({
      order: 1,
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: categories.length,
      categories,
    });
  } catch (error) {
    console.error("Get admin categories error:", error);

    return res.status(500).json({
      success: false,
      message: "Kategoriyalarni olishda xatolik.",
    });
  }
};

// Yangi kategoriya yaratish
export const createCategory = async (req, res) => {
  try {
    const { name, slug, description, icon, isActive, order } = req.body;

    if (!name || typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Kategoriya nomini kiriting.",
      });
    }

    const finalSlug = createSlug(
      typeof slug === "string" && slug.trim() ? slug : name
    );

    if (!finalSlug) {
      return res.status(400).json({
        success: false,
        message: "Kategoriya slug qiymati noto'g'ri.",
      });
    }

    const existingCategory = await Category.findOne({
      slug: finalSlug,
    });

    if (existingCategory) {
      return res.status(409).json({
        success: false,
        message: "Bu slug bilan kategoriya mavjud.",
      });
    }

    const category = await Category.create({
      name: name.trim(),
      slug: finalSlug,
      description: description || "",
      icon: icon || "",
      isActive: isActive ?? true,
      order: order ?? 0,
    });

    return res.status(201).json({
      success: true,
      message: "Kategoriya yaratildi.",
      category,
    });
  } catch (error) {
    console.error("Create category error:", error);

    return res.status(500).json({
      success: false,
      message: "Kategoriya yaratishda xatolik.",
    });
  }
};

// Kategoriyani yangilash
export const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, slug, description, icon, isActive, order } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Kategoriya ID noto'g'ri.",
      });
    }

    const category = await Category.findById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Kategoriya topilmadi.",
      });
    }

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Kategoriya nomi noto'g'ri.",
        });
      }

      // Mahsulotlar kategoriya nomi bilan bog'langan.
      // Nomni o'zgartirganda ularning category maydonini ham yangilaymiz.
      const oldName = category.name;
      const newName = name.trim();

      if (oldName !== newName) {
        await Product.updateMany(
          { category: oldName },
          { $set: { category: newName } }
        );

        category.name = newName;
      }
    }

    if (slug !== undefined) {
      if (typeof slug !== "string" || !slug.trim()) {
        return res.status(400).json({
          success: false,
          message: "Slug noto'g'ri.",
        });
      }

      const newSlug = createSlug(slug);

      const slugExists = await Category.findOne({
        slug: newSlug,
        _id: { $ne: id },
      });

      if (slugExists) {
        return res.status(409).json({
          success: false,
          message: "Bu slug boshqa kategoriyada ishlatilmoqda.",
        });
      }

      category.slug = newSlug;
    }

    if (description !== undefined) {
      category.description = description;
    }

    if (icon !== undefined) {
      category.icon = icon;
    }

    if (isActive !== undefined) {
      if (typeof isActive !== "boolean") {
        return res.status(400).json({
          success: false,
          message: "isActive boolean bo'lishi kerak.",
        });
      }

      category.isActive = isActive;
    }

    if (order !== undefined) {
      const parsedOrder = Number(order);

      if (!Number.isFinite(parsedOrder)) {
        return res.status(400).json({
          success: false,
          message: "Order raqam bo'lishi kerak.",
        });
      }

      category.order = parsedOrder;
    }

    await category.save();

    return res.status(200).json({
      success: true,
      message: "Kategoriya yangilandi.",
      category,
    });
  } catch (error) {
    console.error("Update category error:", error);

    return res.status(500).json({
      success: false,
      message: "Kategoriyani yangilashda xatolik.",
    });
  }
};

// Kategoriya holatini o'zgartirish
export const toggleCategoryStatus = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Kategoriya ID noto'g'ri.",
      });
    }

    const category = await Category.findById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Kategoriya topilmadi.",
      });
    }

    category.isActive = !category.isActive;

    await category.save();

    return res.status(200).json({
      success: true,
      message: "Kategoriya holati o'zgartirildi.",
      category,
    });
  } catch (error) {
    console.error("Toggle category error:", error);

    return res.status(500).json({
      success: false,
      message: "Kategoriya holatini o'zgartirishda xatolik.",
    });
  }
};

// Kategoriyani o'chirish
export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Kategoriya ID noto'g'ri.",
      });
    }

    const category = await Category.findById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Kategoriya topilmadi.",
      });
    }

    // Mahsulotlar ishlatayotgan kategoriyani o'chirmaymiz
    const productsExist = await Product.exists({
      category: category.name,
    });

    if (productsExist) {
      return res.status(409).json({
        success: false,
        message:
          "Bu kategoriyada mahsulotlar mavjud. Avval ularni boshqa kategoriyaga o'tkazing.",
      });
    }

    await Category.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Kategoriya o'chirildi.",
    });
  } catch (error) {
    console.error("Delete category error:", error);

    return res.status(500).json({
      success: false,
      message: "Kategoriyani o'chirishda xatolik.",
    });
  }
};
