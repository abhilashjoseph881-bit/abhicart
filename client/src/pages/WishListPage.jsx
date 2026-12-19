import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../services/api";

export default function WishlistPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadWishlist = async () => {
    try {
      const { data } = await api.get("/auth/wishlist");
      setItems(data);
    } catch (err) {
      toast.error("Please login to view your wishlist");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWishlist();
  }, []);

  const handleRemove = async (productId) => {
    try {
      await api.post(`/auth/wishlist/${productId}`);
      setItems((prev) => prev.filter((item) => item._id !== productId));
      toast.success("Removed from wishlist");
    } catch (err) {
      toast.error("Failed to remove item");
    }
  };

  if (loading) return <div className="container"><p>Loading wishlist...</p></div>;

  return (
    <div className="container">
      <h2>My Wishlist</h2>
      {items.length === 0 ? (
        <p style={{ marginTop: "1rem" }}>
          No favorites saved yet.{" "}
          <Link to="/" style={{ color: "#2563eb" }}>Browse products</Link>
        </p>
      ) : (
        <div className="product-grid" style={{ marginTop: "1.5rem" }}>
          {items.map((product) => (
            <div key={product._id} className="product-card">
              <Link to={`/product/${product._id}`}>
                <img src={product.image} alt={product.title} />
              </Link>
              <div className="product-info">
                <Link to={`/product/${product._id}`}>
                  <h3>{product.title}</h3>
                </Link>
                <p className="price">₹{product.price.toLocaleString("en-IN")}</p>
                <button
                  className="btn"
                  style={{ marginTop: "0.75rem", width: "100%" }}
                  onClick={() => handleRemove(product._id)}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}