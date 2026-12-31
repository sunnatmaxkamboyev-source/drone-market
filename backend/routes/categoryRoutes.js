
import express from "express";

import {
  getCategories,
  getAdminCategories,
  createCategory,
  updateCategory,
  toggleCategoryStatus,
  deleteCategory,
} from "../controllers/categoryController.js";

import adminAuth from "../middleware/adminAuth.js";

const router = express.Router();

// Public: faol kategoriyalar
router.get("/", getCategories);

// Admin: barcha kategoriyalar
router.get("/admin/all", adminAuth, getAdminCategories);

// Admin: yangi kategoriya
router.post("/admin", adminAuth, createCategory);

// Admin: kategoriyani tahrirlash
router.put("/admin/:id", adminAuth, updateCategory);

// Admin: kategoriya holatini o'zgartirish
router.patch("/admin/:id/status", adminAuth, toggleCategoryStatus);

// Admin: kategoriyani o'chirish
router.delete("/admin/:id", adminAuth, deleteCategory);

export default router;
