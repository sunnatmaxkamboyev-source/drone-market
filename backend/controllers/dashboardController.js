import Product from "../models/Product.js";
import Category from "../models/Category.js";
import Order from "../models/Order.js";

export const getDashboardStats = async (req, res) => {
  try {
    // Barcha statistikalarni parallel hisoblash
    const [
      totalProducts,
      activeProducts,
      totalCategories,
      activeCategories,
      totalOrders,
      pendingOrders,
      confirmedOrders,
      processingOrders,
      shippedOrders,
      deliveredOrders,
      cancelledOrders,
      orderValueResult,
      recentOrders,
    ] = await Promise.all([
      Product.countDocuments(),
      Product.countDocuments({ isActive: true }),

      Category.countDocuments(),
      Category.countDocuments({ isActive: true }),

      Order.countDocuments(),
      Order.countDocuments({ status: "pending" }),
      Order.countDocuments({ status: "confirmed" }),
      Order.countDocuments({ status: "processing" }),
      Order.countDocuments({ status: "shipped" }),
      Order.countDocuments({ status: "delivered" }),
      Order.countDocuments({ status: "cancelled" }),

      Order.aggregate([
        {
          $match: {
            status: { $ne: "cancelled" },
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$totalPrice" },
          },
        },
      ]),

      Order.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select("fullName totalPrice status createdAt items")
        .lean(),
    ]);

    const totalOrderValue = orderValueResult[0]?.total || 0;

    res.status(200).json({
      success: true,

      stats: {
        totalProducts,
        activeProducts,
        totalCategories,
        activeCategories,
        totalOrders,
        pendingOrders,
        confirmedOrders,
        processingOrders,
        shippedOrders,
        deliveredOrders,
        cancelledOrders,
        totalOrderValue,
      },

      recentOrders: recentOrders.map((order) => ({
        _id: order._id,
        fullName: order.fullName,
        totalPrice: order.totalPrice,
        status: order.status,
        createdAt: order.createdAt,
        itemsCount: order.items.reduce(
          (total, item) => total + item.quantity,
          0
        ),
      })),
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);

    res.status(500).json({
      success: false,
      message: "Dashboard ma'lumotlarini olishda xatolik.",
    });
  }
};
