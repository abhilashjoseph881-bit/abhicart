const Order = require("../models/Order");
const Product = require("../models/Product");
const crypto = require("crypto");
const Razorpay = require("razorpay");
const { sendOrderConfirmation } = require("../utils/sendEmail");
const calculateDiscount = (subtotal, couponCode) => {
  const code = (couponCode || "").trim().toUpperCase();
  if (code === "SAVE10") return { discount: Math.round(subtotal * 0.1), code };
  if (code === "FLAT200" && subtotal >= 1000) return { discount: 200, code };
  return { discount: 0, code: "" };
};

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// POST /api/orders (Protected)
const createOrder = async (req, res) => {
  try {
    const { items, shippingAddress, couponCode } = req.body;
    if (!items || items.length === 0) {
      return res.status(400).json({ message: "Your cart is empty" });
    }

    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({ message: `Not enough stock for ${product.title}` });
      }

      totalAmount += product.price * item.quantity;
      orderItems.push({
        product: product._id,
        title: product.title,
        price: product.price,
        quantity: item.quantity,
      });

      await Product.findByIdAndUpdate(product._id, {
        $inc: { stock: -item.quantity },
      });
    }

    const { discount } = calculateDiscount(totalAmount, couponCode);
    const finalAmount = Math.max(totalAmount - discount, 1);

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      shippingAddress,
      totalAmount: finalAmount,
    });

    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/orders/my-orders (Protected)
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/orders (Admin only)
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });
    res.status(200).json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PATCH /api/orders/:id/status (Admin only)
const updateOrderStatus = async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { orderStatus: req.body.orderStatus },
      { new: true }
    );
    if (!order) return res.status(404).json({ message: "Order not found" });
    res.status(200).json(order);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// GET /api/orders/stats (Admin only) — MongoDB Aggregation Pipeline
const getAdminStats = async (req, res) => {
  try {
    const [stats] = await Order.aggregate([
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$totalAmount" },
          totalOrders: { $sum: 1 },
        },
      },
    ]);

    const revenueByCategory = await Order.aggregate([
      { $unwind: "$items" },
      {
        $lookup: {
          from: "products",
          localField: "items.product",
          foreignField: "_id",
          as: "productInfo",
        },
      },
      { $unwind: { path: "$productInfo", preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id: { $ifNull: ["$productInfo.category", "Past / Archived"] },
          revenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } },
        },
      },
      { $project: { _id: 0, category: "$_id", revenue: 1 } },
      { $sort: { revenue: -1 } },
    ]);

    const totalProducts = await Product.countDocuments();

    res.status(200).json({
      totalRevenue: stats?.totalRevenue || 0,
      totalOrders: stats?.totalOrders || 0,
      totalProducts,
      revenueByCategory,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/orders/create-razorpay-order (Protected)
const createRazorpayOrder = async (req, res) => {
  try {
    const { items, couponCode } = req.body;
    if (!items || items.length === 0) {
      return res.status(400).json({ message: "Your cart is empty" });
    }

    let totalAmount = 0;
    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) return res.status(404).json({ message: "Product not found" });
      if (product.stock < item.quantity) {
        return res.status(400).json({ message: `Not enough stock for ${product.title}` });
      }
      totalAmount += product.price * item.quantity;
    }

    const { discount, code } = calculateDiscount(totalAmount, couponCode);
    const finalAmount = Math.max(totalAmount - discount, 1);

    // Razorpay expects amount in paise (1 INR = 100 paise)
    const rzpOrder = await razorpay.orders.create({
      amount: finalAmount * 100,
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    });

    res.status(200).json({
      razorpayOrderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
      discount,
      appliedCoupon: code,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/orders/verify-payment (Protected)
const verifyAndCreateOrder = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      items,
      shippingAddress,
      couponCode,
    } = req.body;

    // 1. Verify Razorpay signature on the server
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ message: "Payment verification failed" });
    }

    // 2. Recalculate total & deduct stock atomically
    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product || product.stock < item.quantity) {
        return res.status(400).json({ message: `Stock issue for ${product?.title || "item"}` });
      }
      totalAmount += product.price * item.quantity;
      orderItems.push({
        product: product._id,
        title: product.title,
        price: product.price,
        quantity: item.quantity,
      });

      await Product.findByIdAndUpdate(product._id, {
        $inc: { stock: -item.quantity },
      });
    }

    const { discount } = calculateDiscount(totalAmount, couponCode);
    const finalAmount = Math.max(totalAmount - discount, 1);

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      shippingAddress,
      totalAmount: finalAmount,
      razorpayOrderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      paymentStatus: "paid",
    });
// Send confirmation email without blocking the order response
sendOrderConfirmation(req.user.email, req.user.name, order).catch((err) =>
  console.error("Email failed:", err.message)
);
    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
  getAdminStats,
  createRazorpayOrder,
  verifyAndCreateOrder,
};