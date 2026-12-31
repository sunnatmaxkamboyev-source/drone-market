import fs from "fs";

export const uploadProductImage = (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: "Rasm tanlanmadi.",
    });
  }

  const imageUrl = `http://localhost:${process.env.PORT || 5000}/uploads/products/${req.file.filename}`;

  res.status(201).json({
    success: true,
    message: "Rasm muvaffaqiyatli yuklandi.",
    image: imageUrl,
  });
};

export const handleUploadError = (error, req, res, next) => {
  if (req.file?.path) {
    fs.unlink(req.file.path, () => {});
  }

  if (error instanceof Error) {
    return res.status(400).json({
      success: false,
      message:
        error.code === "LIMIT_FILE_SIZE"
          ? "Rasm hajmi 5 MB dan oshmasligi kerak."
          : error.message,
    });
  }

  next(error);
};
