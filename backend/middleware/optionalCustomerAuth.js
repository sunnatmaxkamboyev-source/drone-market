import jwt from "jsonwebtoken";
import Customer from "../models/Customer.js";

const optionalCustomerAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    // Token bo'lmasa, guest sifatida davom etadi.
    if (!authHeader) {
      return next();
    }

    if (!authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authorization token formati noto'g'ri.",
      });
    }

    const token = authHeader.split(" ")[1];

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET topilmadi.");
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.role !== "customer" || !decoded.id) {
      return res.status(403).json({
        success: false,
        message: "Mijoz tokeni noto'g'ri.",
      });
    }

    const customer = await Customer.findById(decoded.id);

    if (!customer) {
      return res.status(401).json({
        success: false,
        message: "Mijoz akkaunti topilmadi.",
      });
    }

    if (!customer.isActive || !customer.isEmailVerified) {
      return res.status(403).json({
        success: false,
        message: "Mijoz akkaunti faol emas yoki email tasdiqlanmagan.",
      });
    }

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

    console.error("Optional customer auth error:", error);

    return res.status(500).json({
      success: false,
      message: "Autentifikatsiyada server xatoligi.",
    });
  }
};

export default optionalCustomerAuth;
