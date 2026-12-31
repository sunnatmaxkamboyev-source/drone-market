import jwt from "jsonwebtoken";
import Customer from "../models/Customer.js";

const customerAuth = async (req, res, next) => {
  try {
    // 1. Authorization headerni olish
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Tizimga kirishingiz kerak.",
      });
    }

    // 2. Tokenni ajratib olish
    const token = authHeader.split(" ")[1];

    // 3. JWT_SECRET mavjudligini tekshirish
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET topilmadi.");
    }

    // 4. Tokenni tekshirish
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 5. Token mijozga tegishlimi?
    if (decoded.role !== "customer" || !decoded.id) {
      return res.status(403).json({
        success: false,
        message: "Bu sahifaga kirish huquqingiz yo'q.",
      });
    }

    // 6. Mijozni bazadan topish
    const customer = await Customer.findById(decoded.id);

    if (!customer) {
      return res.status(401).json({
        success: false,
        message: "Mijoz akkaunti topilmadi.",
      });
    }

    // 7. Akkaunt holatini tekshirish
    if (!customer.isActive) {
      return res.status(403).json({
        success: false,
        message: "Akkauntingiz faol emas.",
      });
    }

    if (!customer.isEmailVerified) {
      return res.status(403).json({
        success: false,
        message: "Emailingizni tasdiqlashingiz kerak.",
      });
    }

    // 8. Mijozni requestga biriktirish
    req.customer = customer;

    next();
  } catch (error) {
    if (
      error.name === "TokenExpiredError" ||
      error.name === "JsonWebTokenError"
    ) {
      return res.status(401).json({
        success: false,
        message: "Token yaroqsiz yoki muddati tugagan. Qayta kiring.",
      });
    }

    console.error("Customer auth error:", error);

    return res.status(500).json({
      success: false,
      message: "Autentifikatsiyada server xatoligi yuz berdi.",
    });
  }
};

export default customerAuth;
