
import express from "express";

import {
  createOrder,
  getMyOrders,
  cancelMyOrder,
  hideMyOrder,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
} from "../controllers/orderController.js";

import adminAuth from "../middleware/adminAuth.js";
import customerAuth from "../middleware/customerAuth.js";
import optionalCustomerAuth from "../middleware/optionalCustomerAuth.js";

const router = express.Router();

// MIJOZ BUYURTMALARI
router.post("/", optionalCustomerAuth, createOrder);

router.get("/my-orders", customerAuth, getMyOrders);

router.patch(
  "/my-orders/:id/cancel",
  customerAuth,
  cancelMyOrder
);

router.patch(
  "/my-orders/:id/hide",
  customerAuth,
  hideMyOrder
);

// ADMIN BUYURTMALARI
router.get("/", adminAuth, getAllOrders);

router.get("/:id", adminAuth, getOrderById);

router.patch("/:id/status", adminAuth, updateOrderStatus);

export default router;
