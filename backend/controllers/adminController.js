import crypto from "crypto";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

import Admin from "../models/Admin.js";
import { sendVerificationEmail } from "../utils/emailService.js";

// Tasdiqlash kodi yaratish
const generateVerificationCode = () => {
  return crypto.randomInt(100000, 1000000).toString();
};

// Kodni hash qilish
const hashCode = (code) => {
  return crypto.createHash("sha256").update(code).digest("hex");
};

// Maxfiy setup kalitini tekshirish
const isValidSetupKey = (providedKey) => {
  const secret = process.env.ADMIN_SETUP_KEY;

  if (typeof providedKey !== "string" || !secret) {
    return false;
  }

  const providedBuffer = Buffer.from(providedKey);
  const secretBuffer = Buffer.from(secret);

  return (
    providedBuffer.length === secretBuffer.length &&
    crypto.timingSafeEqual(providedBuffer, secretBuffer)
  );
};

// Admin ro'yxatdan o'tkazish
export const registerAdmin = async (req, res) => {
  try {
    const { fullName, email, password, setupKey } = req.body;

    if (
      typeof fullName !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Ma'lumotlar noto'g'ri.",
      });
    }

    if (!isValidSetupKey(setupKey)) {
      return res.status(403).json({
        success: false,
        message: "Admin yaratish uchun ruxsat yo'q.",
      });
    }

    const normalizedName = fullName.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (normalizedName.length < 3 || normalizedName.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Ism 3 dan 100 belgigacha bo'lishi kerak.",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Email manzili noto'g'ri.",
      });
    }

    if (
      password.length < 8 ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      return res.status(400).json({
        success: false,
        message: "Parol kamida 8 belgidan iborat bo'lishi kerak.",
      });
    }

    const adminCount = await Admin.countDocuments();

    if (adminCount > 0) {
      return res.status(403).json({
        success: false,
        message: "Admin ro'yxatdan o'tkazish yopilgan.",
      });
    }

    const existingAdmin = await Admin.findOne({
      email: normalizedEmail,
    });

    if (existingAdmin) {
      return res.status(409).json({
        success: false,
        message: "Bu email allaqachon mavjud.",
      });
    }

    const verificationCode = generateVerificationCode();
    const hashedPassword = await bcrypt.hash(password, 12);

    const admin = await Admin.create({
      fullName: normalizedName,
      email: normalizedEmail,
      password: hashedPassword,
      emailVerificationCode: hashCode(verificationCode),
      emailVerificationExpires: new Date(Date.now() + 10 * 60 * 1000),
    });

    try {
      await sendVerificationEmail(normalizedEmail, verificationCode);
    } catch (emailError) {
      await Admin.findByIdAndDelete(admin._id);

      console.error("Verification email error:", emailError.message);

      return res.status(500).json({
        success: false,
        message: "Tasdiqlash emailini yuborib bo'lmadi.",
      });
    }

    return res.status(201).json({
      success: true,
      message: "Emailingizga tasdiqlash kodi yuborildi.",
      adminId: admin._id,
    });
  } catch (error) {
    console.error("Admin register error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server xatoligi.",
    });
  }
};

// Emailni tasdiqlash
export const verifyAdminEmail = async (req, res) => {
  try {
    const { adminId, code } = req.body;

    if (
      typeof adminId !== "string" ||
      !/^[a-f\d]{24}$/i.test(adminId) ||
      typeof code !== "string" ||
      !/^\d{6}$/.test(code)
    ) {
      return res.status(400).json({
        success: false,
        message: "Tasdiqlash ma'lumotlari noto'g'ri.",
      });
    }

    const admin = await Admin.findById(adminId).select(
      "+emailVerificationCode +emailVerificationExpires"
    );

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin topilmadi.",
      });
    }

    if (admin.isEmailVerified) {
      return res.status(400).json({
        success: false,
        message: "Email avval tasdiqlangan.",
      });
    }

    if (
      !admin.emailVerificationCode ||
      !admin.emailVerificationExpires ||
      admin.emailVerificationExpires < new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: "Kod muddati tugagan.",
      });
    }

    const submittedCodeHash = hashCode(code);

    const codeIsValid = crypto.timingSafeEqual(
      Buffer.from(submittedCodeHash, "hex"),
      Buffer.from(admin.emailVerificationCode, "hex")
    );

    if (!codeIsValid) {
      return res.status(400).json({
        success: false,
        message: "Tasdiqlash kodi noto'g'ri.",
      });
    }

    admin.isEmailVerified = true;
    admin.emailVerificationCode = null;
    admin.emailVerificationExpires = null;

    await admin.save();

    return res.status(200).json({
      success: true,
      message: "Email muvaffaqiyatli tasdiqlandi.",
    });
  } catch (error) {
    console.error("Admin verification error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server xatoligi.",
    });
  }
};

// Admin login
export const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Email va parolni kiriting.",
      });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET sozlanmagan.");
    }

    const normalizedEmail = email.trim().toLowerCase();

    const admin = await Admin.findOne({
      email: normalizedEmail,
    }).select("+password");

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Email yoki parol noto'g'ri.",
      });
    }

    const passwordIsValid = await bcrypt.compare(
      password,
      admin.password
    );

    if (!passwordIsValid) {
      return res.status(401).json({
        success: false,
        message: "Email yoki parol noto'g'ri.",
      });
    }

    if (!admin.isEmailVerified) {
      return res.status(403).json({
        success: false,
        message: "Avval emailingizni tasdiqlang.",
      });
    }

    if (!admin.isActive) {
      return res.status(403).json({
        success: false,
        message: "Admin hisobingiz bloklangan.",
      });
    }

    const token = jwt.sign(
      {
        adminId: admin._id.toString(),
        role: admin.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    admin.lastLogin = new Date();
    await admin.save();

    return res.status(200).json({
      success: true,
      message: "Admin tizimga muvaffaqiyatli kirdi.",
      token,
      admin: {
        id: admin._id,
        fullName: admin.fullName,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    console.error("Admin login error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server xatoligi.",
    });
  }
};

// Joriy admin profilini olish
export const getAdminProfile = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      admin: req.admin,
    });
  } catch (error) {
    console.error("Admin profile error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server xatoligi.",
    });
  }
};

// Admin profilini yangilash
export const updateAdminProfile = async (req, res) => {
  try {
    const { fullName, email } = req.body;

    if (
      typeof fullName !== "string" ||
      typeof email !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Ism va emailni to'g'ri kiriting.",
      });
    }

    const normalizedName = fullName.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (normalizedName.length < 3 || normalizedName.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Ism 3 dan 100 belgigacha bo'lishi kerak.",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Email manzili noto'g'ri.",
      });
    }

    const admin = await Admin.findById(req.admin.id);

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin topilmadi.",
      });
    }

    const existingAdmin = await Admin.findOne({
      email: normalizedEmail,
      _id: { $ne: admin._id },
    });

    if (existingAdmin) {
      return res.status(409).json({
        success: false,
        message: "Bu email boshqa admin tomonidan ishlatilmoqda.",
      });
    }

    admin.fullName = normalizedName;
    admin.email = normalizedEmail;

    await admin.save();

    return res.status(200).json({
      success: true,
      message: "Profil muvaffaqiyatli yangilandi.",
      admin: {
        id: admin._id,
        fullName: admin.fullName,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    console.error("Admin update profile error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server xatoligi.",
    });
  }
};

// Admin parolini o'zgartirish
export const changeAdminPassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (
      typeof currentPassword !== "string" ||
      typeof newPassword !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Parol ma'lumotlarini to'g'ri kiriting.",
      });
    }

    if (
      newPassword.length < 8 ||
      Buffer.byteLength(newPassword, "utf8") > 72
    ) {
      return res.status(400).json({
        success: false,
        message: "Yangi parol kamida 8 belgidan iborat bo'lishi kerak.",
      });
    }

    const admin = await Admin.findById(req.admin.id).select("+password");

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin topilmadi.",
      });
    }

    const passwordIsValid = await bcrypt.compare(
      currentPassword,
      admin.password
    );

    if (!passwordIsValid) {
      return res.status(400).json({
        success: false,
        message: "Joriy parol noto'g'ri.",
      });
    }

    const samePassword = await bcrypt.compare(
      newPassword,
      admin.password
    );

    if (samePassword) {
      return res.status(400).json({
        success: false,
        message: "Yangi parol eski paroldan farq qilishi kerak.",
      });
    }

    admin.password = await bcrypt.hash(newPassword, 12);

    await admin.save();

    return res.status(200).json({
      success: true,
      message: "Parol muvaffaqiyatli o'zgartirildi.",
    });
  } catch (error) {
    console.error("Admin change password error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server xatoligi.",
    });
  }
};
