const dotenv = require("dotenv");
const connectDB = require("./config/db");
const Product = require("./models/Product");
const User = require("./models/User");

dotenv.config();

const sampleProducts = [
  {
    title: "Wireless Noise-Cancelling Headphones",
    description: "Over-ear Bluetooth headphones with 30-hour battery life and deep bass.",
    price: 4999,
    category: "Electronics",
    stock: 25,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600",
    ratingsAverage: 4.7,
    ratingsCount: 128,
  },
  {
    title: "Mechanical Gaming Keyboard",
    description: "Compact 75% wireless mechanical keyboard with tactile switches.",
    price: 3499,
    category: "Electronics",
    stock: 15,
    image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600",
    ratingsAverage: 4.6,
    ratingsCount: 84,
  },
  {
    title: "Classic Running Sneakers",
    description: "Lightweight breathable mesh running shoes built for daily comfort.",
    price: 2799,
    category: "Footwear",
    stock: 40,
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600",
    ratingsAverage: 4.4,
    ratingsCount: 210,
  },
  {
    title: "Minimalist Leather Backpack",
    description: "Water-resistant everyday backpack with a padded 15-inch laptop sleeve.",
    price: 2299,
    category: "Accessories",
    stock: 18,
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600",
    ratingsAverage: 4.8,
    ratingsCount: 65,
  },
  {
    title: "Oversized Cotton Hoodie",
    description: "Heavyweight 100% combed cotton hoodie in a relaxed everyday fit.",
    price: 1499,
    category: "Clothing",
    stock: 50,
    image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600",
    ratingsAverage: 4.5,
    ratingsCount: 92,
  },
  {
    title: "Ceramic Pour-Over Coffee Set",
    description: "Handcrafted matte ceramic dripper and carafe for morning coffee.",
    price: 1899,
    category: "Home",
    stock: 12,
    image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600",
    ratingsAverage: 4.9,
    ratingsCount: 41,
  },
  {
  title: "3D Running Sneakers",
  description: "Lightweight breathable mesh running shoes built for daily comfort.",
  price: 2799,
  category: "Footwear",
  stock: 40,
  image: "/images/sneakers.png",
  modelUrl: "https://modelviewer.dev/shared-assets/models/glTF-Sample-Assets/Models/MaterialsVariantsShoe/glTF-Binary/MaterialsVariantsShoe.glb",
  ratingsAverage: 4.4,
  ratingsCount: 210,
},
];

const seedData = async () => {
  try {
    await connectDB();

    await Product.deleteMany();
    await Product.insertMany(sampleProducts);

    await User.deleteMany();
    await User.create([
      {
        name: "Demo Customer",
        email: "demo@abhicart.com",
        password: "password123",
        role: "customer",
      },
      {
        name: "Admin User",
        email: "admin@abhicart.com",
        password: "password123",
        role: "admin",
      },
    ]);

    console.log("Sample products and demo users seeded successfully!");
    process.exit();
  } catch (error) {
    console.error("Error seeding data:", error.message);
    process.exit(1);
  }
};

seedData();