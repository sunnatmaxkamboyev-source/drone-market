
import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";

const adminAuth = async (req, res, next) => {
  try {
    // Authorization headerni olish
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Avval admin hisobingizga kiring.",
      });
    }

    // Tokenni ajratib olish
    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Autentifikatsiya tokeni topilmadi.",
      });
    }

    // JWT tokenni tekshirish
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    if (!decoded.adminId) {
      return res.status(401).json({
        success: false,
        message: "Token noto'g'ri.",
      });
    }

    // Adminni bazadan tekshirish
    const admin = await Admin.findById(decoded.adminId);

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Admin hisobi topilmadi.",
      });
    }

    if (!admin.isActive) {
      return res.status(403).json({
        success: false,
        message: "Admin hisobi bloklangan.",
      });
    }

    if (!admin.isEmailVerified) {
      return res.status(403).json({
        success: false,
        message: "Email manzilingiz tasdiqlanmagan.",
      });
    }

    // Admin ma'lumotlarini requestga biriktirish
    req.admin = {
      id: admin._id,
      fullName: admin.fullName,
      email: admin.email,
      role: admin.role,
    };

    next();
  } catch (error) {
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError"
    ) {
      return res.status(401).json({
        success: false,
        message: "Token yaroqsiz yoki muddati tugagan.",
      });
    }

    console.error("Admin authentication error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server xatoligi.",
    });
  }
};

export default adminAuth;
