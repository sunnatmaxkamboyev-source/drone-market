import dotenv from "dotenv";
import mongoose from "mongoose";
import Product from "./models/Product.js";

dotenv.config();

const products = [
  {
    name: "DJI Mini 4 Pro",
    category: "Mini dron",
    price: 8500000,
    oldPrice: 9000000,
    image: "/images/drone-1.png",
    rating: 4.9,
    badge: "TOP SOTUV",
    isFeatured: true,
    isActive: true,
  },
  {
    name: "DJI Air 3",
    category: "Professional dron",
    price: 14200000,
    image: "/images/drone-2.png",
    rating: 4.8,
    badge: "YANGI",
    isFeatured: true,
    isActive: true,
  },
  {
    name: "DJI Mavic 3 Pro",
    category: "Kamera dron",
    price: 24500000,
    oldPrice: 26000000,
    image: "/images/drone-3.png",
    rating: 5.0,
    badge: "CHEGIRMA",
    isFeatured: true,
    isActive: true,
  },
  {
    name: "DJI Avata 2",
    category: "FPV dron",
    price: 12800000,
    image: "/images/drone-4.png",
    rating: 4.9,
    isFeatured: true,
    isActive: true,
  },
];

async function seedProducts() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    await Product.deleteMany({});

    await Product.insertMany(products);

    console.log("4 ta demo mahsulot bazaga qo‘shildi!");

  } catch (error) {
    console.error(error.message);
  } finally {
    await mongoose.disconnect();
  }
}

seedProducts();
