import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import toast from "react-hot-toast";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

export default function AdminPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    totalProducts: 0,
    revenueByCategory: [],
  });
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    category: "Electronics",
    stock: "",
    image: "",
    modelUrl: "",
  });
  const [message, setMessage] = useState("");
  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const loadData = async () => {
    const [statsRes, ordersRes, productsRes] = await Promise.all([
      api.get("/orders/stats"),
      api.get("/orders"),
      api.get("/products?limit=50"),
    ]);
    setStats(statsRes.data);
    setOrders(ordersRes.data);
    setProducts(productsRes.data.products);
  };

  useEffect(() => {
    if (user?.role === "admin") loadData();
  }, [user]);

  if (!user || user.role !== "admin") {
    return (
      <div className="container">
        <h2>Access Denied: Admins Only</h2>
      </div>
    );
  }

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("image", file);

    setUploading(true);
    try {
      const { data } = await api.post("/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setForm((prev) => ({ ...prev, image: data.imageUrl }));
    } catch (err) {
      setMessage(err.response?.data?.message || "Image upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleEditClick = (product) => {
    setEditingId(product._id);
    setForm({
      title: product.title,
      description: product.description,
      price: product.price,
      category: product.category,
      stock: product.stock,
      image: product.image,
      modelUrl: product.modelUrl || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm({
      title: "",
      description: "",
      price: "",
      category: "Electronics",
      stock: "",
      image: "",
      modelUrl: "",
    });
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    setMessage("");
    const payload = { ...form, price: Number(form.price), stock: Number(form.stock) };
    try {
      if (editingId) {
        await api.patch(`/products/${editingId}`, payload);
        setMessage("Product updated successfully!");
        toast.success("Product updated!");
      } else {
        await api.post("/products", payload);
        setMessage("Product created successfully!");
        toast.success("Product created!");
      }
      handleCancelEdit();
      loadData();
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to save product";
      setMessage(msg);
      toast.error(msg);
    }
  };

  const handleDeleteProduct = async (id) => {
    await api.delete(`/products/${id}`);
    loadData();
  };

  const handleStatusChange = async (orderId, orderStatus) => {
    await api.patch(`/orders/${orderId}/status`, { orderStatus });
    loadData();
  };

  return (
    <div className="container">
      <h2>Admin Dashboard</h2>

      <div className="product-grid" style={{ margin: "1.5rem 0" }}>
        <div className="product-card" style={{ padding: "1.25rem" }}>
          <p>Total Revenue</p>
          <h3 className="price">₹{stats.totalRevenue.toLocaleString("en-IN")}</h3>
        </div>
        <div className="product-card" style={{ padding: "1.25rem" }}>
          <p>Total Orders</p>
          <h3 className="price">{stats.totalOrders}</h3>
        </div>
        <div className="product-card" style={{ padding: "1.25rem" }}>
          <p>Total Products</p>
          <h3 className="price">{stats.totalProducts}</h3>
        </div>
      </div>

      <div className="product-card" style={{ padding: "1.25rem", marginBottom: "2rem" }}>
        <h3 style={{ marginBottom: "1rem" }}>Revenue by Category (₹)</h3>
        {stats.revenueByCategory?.length > 0 ? (
          <div style={{ width: "100%", height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.revenueByCategory}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="category" />
                <YAxis />
                <Tooltip formatter={(val) => `₹${val.toLocaleString("en-IN")}`} />
                <Bar dataKey="revenue" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p style={{ color: "#64748b" }}>
            No category revenue data yet. Place an order to populate this chart.
          </p>
        )}
      </div>

      <h3>{editingId ? "Edit Product" : "Add New Product"}</h3>
      {message && <p style={{ color: "#2563eb", marginTop: "0.5rem" }}>{message}</p>}
      <form
        onSubmit={handleAddProduct}
        style={{ display: "grid", gap: "0.75rem", maxWidth: "500px", margin: "1rem 0 2rem" }}
      >
        <input
          className="search-input"
          placeholder="Title"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          required
        />
        <input
          className="search-input"
          placeholder="Description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          required
        />
        <input
          className="search-input"
          type="number"
          placeholder="Price"
          value={form.price}
          onChange={(e) => setForm({ ...form, price: e.target.value })}
          required
        />
        <input
          className="search-input"
          type="number"
          placeholder="Stock"
          value={form.stock}
          onChange={(e) => setForm({ ...form, stock: e.target.value })}
          required
        />
        <select
          className="sort-select"
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
        >
          <option>Electronics</option>
          <option>Clothing</option>
          <option>Footwear</option>
          <option>Accessories</option>
          <option>Home</option>
        </select>
        <input type="file" accept="image/*" onChange={handleImageUpload} />
        {uploading && <p>Uploading image...</p>}
        <input
          className="search-input"
          placeholder="Image URL"
          value={form.image}
          onChange={(e) => setForm({ ...form, image: e.target.value })}
          required
        />
        <input
          className="search-input"
          placeholder="3D Model URL (optional, e.g. /models/watch.glb)"
          value={form.modelUrl}
          onChange={(e) => setForm({ ...form, modelUrl: e.target.value })}
        />
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <button type="submit" className="btn active">
            {editingId ? "Save Changes" : "Create Product"}
          </button>
          {editingId && (
            <button type="button" className="btn" onClick={handleCancelEdit}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <h3>Manage Orders</h3>
      <div style={{ display: "grid", gap: "0.75rem", margin: "1rem 0 2rem" }}>
        {orders.map((order) => (
          <div
            key={order._id}
            className="product-card"
            style={{
              padding: "1rem",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div>
              <p>
                <strong>{order.user?.name}</strong> ({order.user?.email})
              </p>
              <p>
                ₹{order.totalAmount.toLocaleString("en-IN")} — {order.shippingAddress}
              </p>
            </div>
            <select
              className="sort-select"
              value={order.orderStatus}
              onChange={(e) => handleStatusChange(order._id, e.target.value)}
            >
              <option value="processing">processing</option>
              <option value="shipped">shipped</option>
              <option value="delivered">delivered</option>
            </select>
          </div>
        ))}
      </div>

      <h3>Manage Products</h3>
      <div style={{ display: "grid", gap: "0.75rem", marginTop: "1rem" }}>
        {products.map((p) => (
          <div
            key={p._id}
            className="product-card"
            style={{
              padding: "1rem",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span>
              {p.title} (Stock: {p.stock})
            </span>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button className="btn" onClick={() => handleEditClick(p)}>
                Edit
              </button>
              <button className="btn" onClick={() => handleDeleteProduct(p._id)}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}