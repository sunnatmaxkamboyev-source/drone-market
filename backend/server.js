
import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "path";

import connectDB from "./config/db.js";

// Routes
import productRoutes from "./routes/productRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import customerRoutes from "./routes/customerRoutes.js";

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Uploaded images uchun static papka
app.use("/uploads", express.static(path.resolve("uploads")));

// API routes
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/uploads", uploadRoutes);
app.use("/api/customers", customerRoutes);

// Asosiy tekshiruv route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Drone Market API ishlayapti.",
  });
});

// Noto‘g‘ri route
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route topilmadi.",
  });
});

// Serverni ishga tushirish
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server http://localhost:${PORT} da ishlayapti`);
    });
  } catch (error) {
    console.error("Serverni ishga tushirishda xatolik:", error.message);
    process.exit(1);
  }
};

startServer();
