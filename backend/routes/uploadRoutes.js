
import express from "express";

import uploadProductImage from "../middleware/uploadProductImage.js";

import {
  uploadProductImage as uploadImage,
  handleUploadError,
} from "../controllers/uploadController.js";

import adminAuth from "../middleware/adminAuth.js";

const router = express.Router();

router.post(
  "/product-image",
  adminAuth,
  (req, res, next) => {
    uploadProductImage.single("image")(req, res, (error) => {
      if (error) {
        return handleUploadError(error, req, res, next);
      }

      next();
    });
  },
  uploadImage
);

export default router;
