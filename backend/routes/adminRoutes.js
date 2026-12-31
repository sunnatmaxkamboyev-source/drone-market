import express from "express";
import { rateLimit } from "express-rate-limit";

import {
  registerAdmin,
  verifyAdminEmail,
  loginAdmin,
  getAdminProfile,
  updateAdminProfile,
  changeAdminPassword,
} from "../controllers/adminController.js";

import { getDashboardStats } from "../controllers/dashboardController.js";

import adminAuth from "../middleware/adminAuth.js";

const router = express.Router();

// Admin ro'yxatdan o'tish himoyasi
const registerLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Juda ko'p urinish. Keyinroq qayta urinib ko'ring.",
  },
});

// Email tasdiqlash himoyasi
const verifyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Tasdiqlash urinishlari chegarasiga yetdingiz.",
  },
});

// Login himoyasi
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Juda ko'p login urinishlari.",
  },
});

// Parol almashtirish himoyasi
const passwordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Juda ko'p urinish. Keyinroq qayta urinib ko'ring.",
  },
});

// Ochiq autentifikatsiya marshrutlari
router.post("/register", registerLimiter, registerAdmin);
router.post("/verify-email", verifyLimiter, verifyAdminEmail);
router.post("/login", loginLimiter, loginAdmin);

// Himoyalangan admin marshrutlari
router.get("/profile", adminAuth, getAdminProfile);

router.put("/profile", adminAuth, updateAdminProfile);

router.put(
  "/change-password",
  adminAuth,
  passwordLimiter,
  changeAdminPassword
);

router.get("/dashboard", adminAuth, getDashboardStats);

export default router;
