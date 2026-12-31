import express from "express";
import rateLimit from "express-rate-limit";

import {
  registerCustomer,
  verifyCustomerEmail,
  loginCustomer,
  getCustomerProfile,
  updateCustomerProfile,
  getAllCustomers,
  getCustomerById,
  updateCustomerStatus,
} from "../controllers/customerController.js";

import customerAuth from "../middleware/customerAuth.js";
import adminAuth from "../middleware/adminAuth.js";

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message:
      "Juda ko'p urinish. 15 daqiqadan keyin qayta urinib ko'ring.",
  },
});

// CUSTOMER AUTHENTICATION

router.post("/register", authLimiter, registerCustomer);

router.post("/verify-email", authLimiter, verifyCustomerEmail);

router.post("/login", authLimiter, loginCustomer);

// CUSTOMER PROFILE

router.get("/me", customerAuth, getCustomerProfile);

router.put("/profile", customerAuth, updateCustomerProfile);

// ADMIN CUSTOMER MANAGEMENT

router.get("/admin", adminAuth, getAllCustomers);

router.get("/admin/:id", adminAuth, getCustomerById);

router.patch(
  "/admin/:id/status",
  adminAuth,
  updateCustomerStatus
);

export default router;
