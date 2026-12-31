import bcrypt from "bcrypt";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import { randomInt } from "crypto";

import Customer from "../models/Customer.js";
import {
  sendCustomerVerificationEmail,
} from "../utils/emailService.js";

// REGISTER CUSTOMER
export const registerCustomer = async (req, res) => {
  try {
    const { fullName, email, phone, password } = req.body;

    if (!fullName || !email || !phone || !password) {
      return res.status(400).json({
        success: false,
        message: "Barcha maydonlarni to'ldiring.",
      });
    }

    if (fullName.trim().length < 3 || fullName.trim().length > 100) {
      return res.status(400).json({
        success: false,
        message: "Ism 3 dan 100 belgigacha bo'lishi kerak.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Email manzil noto'g'ri.",
      });
    }

    if (phone.trim().length < 7 || phone.trim().length > 20) {
      return res.status(400).json({
        success: false,
        message: "Telefon raqam noto'g'ri.",
      });
    }

    if (
      typeof password !== "string" ||
      password.length < 8 ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      return res.status(400).json({
        success: false,
        message: "Parol kamida 8 belgidan iborat bo'lishi kerak.",
      });
    }

    const existingCustomer = await Customer.findOne({
      email: normalizedEmail,
    });

    if (existingCustomer) {
      return res.status(409).json({
        success: false,
        message: "Bu email allaqachon ro'yxatdan o'tgan.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const verificationCode = randomInt(100000, 1000000).toString();

    const verificationExpires = new Date(
      Date.now() + 10 * 60 * 1000
    );

    const customer = await Customer.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      password: hashedPassword,
      emailVerificationCode: verificationCode,
      emailVerificationExpires: verificationExpires,
    });

    try {
      await sendCustomerVerificationEmail(
        normalizedEmail,
        verificationCode
      );
    } catch (emailError) {
      await Customer.findByIdAndDelete(customer._id);

      console.error("Customer email error:", emailError.message);

      return res.status(500).json({
        success: false,
        message: "Tasdiqlash emailini yuborishda xatolik.",
      });
    }

    return res.status(201).json({
      success: true,
      message: "Ro'yxatdan o'tdingiz. Emailingizni tasdiqlang.",
      customerId: customer._id,
    });
  } catch (error) {
    console.error("Register customer error:", error);

    return res.status(500).json({
      success: false,
      message: "Ro'yxatdan o'tishda server xatoligi.",
    });
  }
};

// VERIFY CUSTOMER EMAIL
export const verifyCustomerEmail = async (req, res) => {
  try {
    const { customerId, code } = req.body;

    if (!customerId || !code) {
      return res.status(400).json({
        success: false,
        message: "Customer ID va tasdiqlash kodini kiriting.",
      });
    }

    if (!mongoose.isValidObjectId(customerId)) {
      return res.status(400).json({
        success: false,
        message: "Customer ID noto'g'ri.",
      });
    }

    if (!/^\d{6}$/.test(String(code))) {
      return res.status(400).json({
        success: false,
        message: "Tasdiqlash kodi noto'g'ri.",
      });
    }

    const customer = await Customer.findById(customerId).select(
      "+emailVerificationCode +emailVerificationExpires"
    );

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Mijoz topilmadi.",
      });
    }

    if (customer.isEmailVerified) {
      return res.status(400).json({
        success: false,
        message: "Email allaqachon tasdiqlangan.",
      });
    }

    if (
      !customer.emailVerificationCode ||
      !customer.emailVerificationExpires ||
      customer.emailVerificationExpires < new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: "Kod muddati tugagan. Yangi kod so'rang.",
      });
    }

    if (customer.emailVerificationCode !== String(code)) {
      return res.status(400).json({
        success: false,
        message: "Tasdiqlash kodi noto'g'ri.",
      });
    }

    customer.isEmailVerified = true;
    customer.emailVerificationCode = null;
    customer.emailVerificationExpires = null;

    await customer.save();

    return res.status(200).json({
      success: true,
      message: "Email muvaffaqiyatli tasdiqlandi.",
    });
  } catch (error) {
    console.error("Verify customer error:", error);

    return res.status(500).json({
      success: false,
      message: "Email tasdiqlashda server xatoligi.",
    });
  }
};

// LOGIN CUSTOMER
export const loginCustomer = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Email va parolni kiriting.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const customer = await Customer.findOne({
      email: normalizedEmail,
    }).select("+password");

    if (!customer) {
      return res.status(401).json({
        success: false,
        message: "Email yoki parol noto'g'ri.",
      });
    }

    if (!customer.isActive) {
      return res.status(403).json({
        success: false,
        message: "Akkauntingiz faol emas.",
      });
    }

    if (!customer.isEmailVerified) {
      return res.status(403).json({
        success: false,
        message: "Avval emailingizni tasdiqlang.",
      });
    }

    const isPasswordCorrect = await bcrypt.compare(
      password,
      customer.password
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Email yoki parol noto'g'ri.",
      });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET topilmadi.");
    }

    const token = jwt.sign(
      {
        id: customer._id,
        role: "customer",
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      }
    );

    customer.lastLogin = new Date();
    await customer.save();

    return res.status(200).json({
      success: true,
      message: "Tizimga muvaffaqiyatli kirdingiz.",
      token,
      customer: {
        id: customer._id,
        fullName: customer.fullName,
        email: customer.email,
        phone: customer.phone,
        isEmailVerified: customer.isEmailVerified,
      },
    });
  } catch (error) {
    console.error("Login customer error:", error);

    return res.status(500).json({
      success: false,
      message: "Login vaqtida server xatoligi.",
    });
  }
};

// GET CUSTOMER PROFILE
export const getCustomerProfile = async (req, res) => {
  try {
    const customer = req.customer;

    return res.status(200).json({
      success: true,
      customer: {
        id: customer._id,
        fullName: customer.fullName,
        email: customer.email,
        phone: customer.phone,
        isEmailVerified: customer.isEmailVerified,
        createdAt: customer.createdAt,
      },
    });
  } catch (error) {
    console.error("Get customer profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Profil ma'lumotlarini olishda xatolik.",
    });
  }
};

// UPDATE CUSTOMER PROFILE
export const updateCustomerProfile = async (req, res) => {
  try {
    const { fullName, phone } = req.body;
    const customer = req.customer;

    if (
      typeof fullName !== "string" ||
      typeof phone !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Ism va telefon raqamni kiriting.",
      });
    }

    const trimmedName = fullName.trim();
    const trimmedPhone = phone.trim();

    if (trimmedName.length < 3 || trimmedName.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Ism 3 dan 100 belgigacha bo'lishi kerak.",
      });
    }

    if (trimmedPhone.length < 7 || trimmedPhone.length > 20) {
      return res.status(400).json({
        success: false,
        message: "Telefon raqam noto'g'ri.",
      });
    }

    customer.fullName = trimmedName;
    customer.phone = trimmedPhone;

    await customer.save();

    return res.status(200).json({
      success: true,
      message: "Profil muvaffaqiyatli yangilandi.",
      customer: {
        id: customer._id,
        fullName: customer.fullName,
        email: customer.email,
        phone: customer.phone,
        isEmailVerified: customer.isEmailVerified,
        createdAt: customer.createdAt,
      },
    });
  } catch (error) {
    console.error("Update customer profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Profilni yangilashda server xatoligi.",
    });
  }
};






// GET ALL CUSTOMERS (ADMIN)
export const getAllCustomers = async (req, res) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 10)
    );

    const search = String(req.query.search || "").trim();
    const status = req.query.status;

    const filter = {};

    if (search) {
      const escapedSearch = search.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      const regex = new RegExp(escapedSearch, "i");

      filter.$or = [
        { fullName: regex },
        { email: regex },
        { phone: regex },
      ];
    }

    if (status === "active") {
      filter.isActive = true;
    } else if (status === "blocked") {
      filter.isActive = false;
    }

    const totalCustomers = await Customer.countDocuments(filter);

    const customers = await Customer.find(filter)
      .select(
        "fullName email phone isEmailVerified isActive lastLogin createdAt"
      )
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    return res.status(200).json({
      success: true,
      customers,
      pagination: {
        total: totalCustomers,
        page,
        limit,
        totalPages: Math.ceil(totalCustomers / limit),
      },
    });
  } catch (error) {
    console.error("Get all customers error:", error);

    return res.status(500).json({
      success: false,
      message: "Mijozlar ro'yxatini olishda xatolik.",
    });
  }
};

// GET CUSTOMER BY ID (ADMIN)
export const getCustomerById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Mijoz ID noto'g'ri.",
      });
    }

    const customer = await Customer.findById(id)
      .select(
        "fullName email phone isEmailVerified isActive lastLogin createdAt updatedAt"
      )
      .lean();

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Mijoz topilmadi.",
      });
    }

    return res.status(200).json({
      success: true,
      customer,
    });
  } catch (error) {
    console.error("Get customer by ID error:", error);

    return res.status(500).json({
      success: false,
      message: "Mijoz ma'lumotlarini olishda xatolik.",
    });
  }
};

// UPDATE CUSTOMER STATUS (ADMIN)
export const updateCustomerStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Mijoz ID noto'g'ri.",
      });
    }

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive qiymati true yoki false bo'lishi kerak.",
      });
    }

    const customer = await Customer.findByIdAndUpdate(
      id,
      { $set: { isActive } },
      {
        new: true,
        runValidators: true,
      }
    ).select(
      "fullName email phone isEmailVerified isActive lastLogin createdAt"
    );

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Mijoz topilmadi.",
      });
    }

    return res.status(200).json({
      success: true,
      message: isActive
        ? "Mijoz hisobi faollashtirildi."
        : "Mijoz hisobi bloklandi.",
      customer,
    });
  } catch (error) {
    console.error("Update customer status error:", error);

    return res.status(500).json({
      success: false,
      message: "Mijoz statusini o'zgartirishda xatolik.",
    });
  }
};
