import dotenv from "dotenv";
import mongoose from "mongoose";
import Category from "./models/Category.js";

dotenv.config();

const categories = [
  {
    name: "Professional dronlar",
    slug: "professional",
    description: "Professional parvoz va suratga olish uchun.",
    icon: "briefcase",
    order: 1,
  },
  {
    name: "Kamera dronlar",
    slug: "camera",
    description: "Yuqori sifatli foto va video tasvirlar.",
    icon: "camera",
    order: 2,
  },
  {
    name: "Mini dronlar",
    slug: "mini",
    description: "Ixcham, qulay va zamonaviy dronlar.",
    icon: "plane",
    order: 3,
  },
  {
    name: "FPV dronlar",
    slug: "fpv",
    description: "Tezkor va dinamik parvoz tajribasi.",
    icon: "gamepad",
    order: 4,
  },
  {
    name: "Aksessuarlar",
    slug: "accessories",
    description: "Dronlar uchun qo‘shimcha jihozlar.",
    icon: "settings",
    order: 5,
  },
];

async function seedCategories() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    for (const category of categories) {
      await Category.findOneAndUpdate(
        { slug: category.slug },
        { $set: category },
        {
          upsert: true,
          new: true,
          runValidators: true,
        }
      );
    }

    console.log("5 ta kategoriya bazaga qo‘shildi yoki yangilandi!");
  } catch (error) {
    console.error("Seed error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

seedCategories();
