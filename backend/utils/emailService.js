import nodemailer from "nodemailer";

const sendEmail = async (email, code, accountType) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_APP_PASSWORD) {
    throw new Error("Email sozlamalari .env faylida topilmadi.");
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_APP_PASSWORD,
    },
  });

  const isCustomer = accountType === "customer";

  const mailOptions = {
    from: `"Drone Market" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: isCustomer
      ? "Drone Market - Mijoz email tasdiqlash"
      : "Drone Market - Admin email tasdiqlash",

    html: `
      <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; padding: 24px;">
        <h2 style="color: #1677ff;">Drone Market</h2>

        <p>
          ${
            isCustomer
              ? "Hisobingizni tasdiqlash uchun quyidagi koddan foydalaning:"
              : "Admin hisobingizni tasdiqlash uchun quyidagi koddan foydalaning:"
          }
        </p>

        <div style="
          font-size: 32px;
          font-weight: bold;
          letter-spacing: 8px;
          padding: 20px;
          background: #f3f4f6;
          text-align: center;
        ">
          ${code}
        </div>

        <p>Kod 10 daqiqa davomida amal qiladi.</p>

        <p style="color: #777;">
          Agar bu so‘rovni siz yubormagan bo‘lsangiz,
          ushbu xabarni e'tiborsiz qoldiring.
        </p>
      </div>
    `,
  };

  const info = await transporter.sendMail(mailOptions);

  console.log("Verification email sent:", info.messageId);

  return info;
};

// Admin uchun
export const sendVerificationEmail = async (email, code) => {
  return sendEmail(email, code, "admin");
};

// Mijoz uchun
export const sendCustomerVerificationEmail = async (email, code) => {
  return sendEmail(email, code, "customer");
};
