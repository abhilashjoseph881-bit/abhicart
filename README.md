# AbhiCart-Full-Stack E-Commerce Platform

A modern MERN stack e-commerce platform featuring interactive **3D product previews**, **Email OTP login**, **Razorpay test payments**, **Cloudinary image uploads**, **order confirmation emails**, and an **Admin analytics dashboard**.

## Live Demo
- **Frontend (Vercel):** *(add your Vercel URL after deploying)*
- **Backend API (Render):** *(add your Render URL after deploying)*

## Demo Credentials
| Role | Email | Password |
| :--- | :--- | :--- |
| Customer | `demo@abhicart.com` | `password123` |
| Admin | `admin@abhicart.com` | `password123` |

*(One-click **Demo Customer** and **Demo Admin** buttons are also available on the Login page.)*

## Key Features
- **Interactive 3D Experience:** Rotatable 3D product previews (`<model-viewer>`) with a **3D View / Photo** toggle and a featured 3D hero banner.
- **Storefront & UX:** Live search, category filters, price/rating sorting, pagination, star ratings on product cards, persistent **Light / Dark mode**, and toast notifications (`react-hot-toast`).
- **Authentication & Security:** JWT auth, bcrypt password hashing, **Email OTP login** (SHA-256 hashed 6-digit code with 10-minute expiry), role-based access control, `helmet` security headers, and `express-rate-limit` on auth endpoints.
- **Cart, Promo Codes & Checkout:** Persistent cart, server-validated coupon codes (`SAVE10` for 10% off, `FLAT200` for ₹200 off ₹1,000+), **Razorpay Test Mode** checkout with HMAC-SHA256 signature verification, atomic stock deduction (`$inc`), and automated **order confirmation emails** (`nodemailer`).
- **Wishlist & Reviews:** MongoDB-backed wishlist (`🤍 / ❤️`) and 1–5 star customer reviews with automatic average rating recalculation.
- **Admin Dashboard:** Full product **CRUD** (Create, Edit, Delete) with duplicate-title protection, **Cloudinary + Multer** image uploads, optional 3D `.glb` model support, order status management, and a **Revenue by Category** bar chart (`Recharts` + MongoDB Aggregation Pipeline).

## Tech Stack
- **Frontend:** React (Vite), React Router, Axios, Recharts, React Hot Toast, `<model-viewer>`
- **Backend:** Node.js, Express, MongoDB (Mongoose), JWT, Bcrypt, Razorpay, Cloudinary, Multer, Nodemailer, Helmet, Express Rate Limit
- **Deployment:** Vercel (Frontend), Render (Backend), MongoDB Atlas (Database)

## Project Structure
```text
abhicart/
├── client/                 # React + Vite frontend
│   ├── public/images/      # Local product thumbnails
│   ├── src/
│   │   ├── components/     # Navbar
│   │   ├── context/        # AuthContext, CartContext
│   │   ├── pages/          # Home, ProductDetail, Cart, Orders, Wishlist, Login, Admin
│   │   └── services/       # Axios API helper
│   └── vercel.json
└── server/                 # Node.js + Express backend
    ├── config/             # MongoDB connection
    ├── controllers/        # Auth, Product, Order controllers
    ├── middleware/         # JWT protect & adminOnly middleware
    ├── models/             # User, Product, Order schemas
    ├── routes/             # REST API & upload routes
    ├── utils/              # Nodemailer email & OTP helper
    ├── seed.js             # Database seed script
    └── server.js
```

## Local Setup

### 1. Clone the repository
```bash
git clone https://github.com/abhilashjoseph881-bit/abhicart.git
cd abhicart
```

### 2. Backend (`server/`)
```bash
cd server
npm install
```
Create `server/.env`:
```env
PORT=3000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
RAZORPAY_KEY_ID=rzp_test_your_key_id
RAZORPAY_KEY_SECRET=your_razorpay_secret
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_key
CLOUDINARY_API_SECRET=your_cloudinary_secret
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_16_char_gmail_app_password
```
Seed sample products & demo users, then start the server:
```bash
node seed.js
npm run dev
```

### 3. Frontend (`client/`)
```bash
cd ../client
npm install
```
Create `client/.env`:
```env
VITE_API_URL=http://localhost:3000/api
```
Start the frontend:
```bash
npm run dev
```
Open `http://localhost:5173`.

## API Overview
- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/send-otp`, `POST /api/auth/verify-otp`, `GET /api/auth/me`
- **Wishlist:** `GET /api/auth/wishlist`, `POST /api/auth/wishlist/:productId`
- **Products:** `GET /api/products`, `GET /api/products/:id`, `POST /api/products` (Admin), `PATCH /api/products/:id` (Admin), `DELETE /api/products/:id` (Admin), `POST /api/products/:id/reviews`
- **Orders & Payments:** `POST /api/orders/create-razorpay-order`, `POST /api/orders/verify-payment`, `GET /api/orders/my-orders`, `GET /api/orders` (Admin), `PATCH /api/orders/:id/status` (Admin), `GET /api/orders/stats` (Admin)
- **Uploads:** `POST /api/upload` (Admin)

## Promo Codes for Testing
- **`SAVE10`** — 10% off order total
- **`FLAT200`** — ₹200 off orders of ₹1,000 or more
