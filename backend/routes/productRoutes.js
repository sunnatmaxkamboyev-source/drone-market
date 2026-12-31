import express from "express";

import {
  getProducts,
  getFeaturedProducts,
  getProductById,
  getAdminProducts,
  createProduct,
  updateProduct,
  toggleProductStatus,
  deleteProduct,
} from "../controllers/productController.js";

import adminAuth from "../middleware/adminAuth.js";

const router = express.Router();

// ==========================================
// PUBLIC ROUTES
// ==========================================

router.get("/", getProducts);
router.get("/featured", getFeaturedProducts);

// ==========================================
// ADMIN ROUTES
// ==========================================

router.get("/admin/all", adminAuth, getAdminProducts);
router.post("/admin", adminAuth, createProduct);
router.put("/admin/:id", adminAuth, updateProduct);
router.patch("/admin/:id/status", adminAuth, toggleProductStatus);
router.delete("/admin/:id", adminAuth, deleteProduct);

// ==========================================
// PUBLIC: BITTA MAHSULOT
// ==========================================

router.get("/:id", getProductById);

export default router;
