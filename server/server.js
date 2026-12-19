const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const helmet = require("helmet");
// Load environment variables from .env
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();
app.use(helmet());
// Middleware
app.use(cors());
app.use(express.json()); // Parses incoming JSON request bodies

// Health check route
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok", message: "API is running" });
});

// Product routes
app.use("/api/products", require("./routes/productRoutes"));
const authRoutes = require("./routes/authRoutes");
app.use("/api/auth", authRoutes);
const orderRoutes = require("./routes/orderRoutes");
app.use("/api/orders", orderRoutes);
const uploadRoutes = require("./routes/uploadRoutes");
app.use("/api/upload", uploadRoutes);
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});