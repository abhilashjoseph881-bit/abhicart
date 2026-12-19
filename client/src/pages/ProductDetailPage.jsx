import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../services/api";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
export default function ProductDetailPage() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [added, setAdded] = useState(false);
  const [view3D, setView3D] = useState(true);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewMsg, setReviewMsg] = useState("");

  const fetchProduct = async () => {
    try {
      const { data } = await api.get(`/products/${id}`);
      setProduct(data);
    } catch (err) {
      console.error("Error loading product:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    addToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
    toast.success("Added to cart!");
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewMsg("");
    try {
      await api.post(`/products/${id}/reviews`, { rating, comment });
      setComment("");
      setReviewMsg("Review submitted!");
      fetchProduct();
    } catch (err) {
      setReviewMsg(err.response?.data?.message || "Failed to submit review");
    }
  };

  if (loading) return <div className="container"><p>Loading...</p></div>;
  if (!product) return <div className="container"><p>Product not found.</p></div>;

  return (
    <div className="container">
      <Link to="/" className="back-link">← Back to Products</Link>
      <div className="detail-layout">
        <div>
          {product.modelUrl && view3D ? (
            <model-viewer
              src={product.modelUrl}
              alt={product.title}
              camera-controls
              auto-rotate
              shadow-intensity="1"
              ar
              style={{
                width: "100%",
                height: "400px",
                backgroundColor: "#f1f5f9",
                borderRadius: "8px",
              }}
            />
          ) : (
            <img src={product.image} alt={product.title} className="detail-img" />
          )}

          {product.modelUrl && (
            <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.75rem" }}>
              <button
                type="button"
                className={view3D ? "btn active" : "btn"}
                onClick={() => setView3D(true)}
              >
                3D View
              </button>
              <button
                type="button"
                className={!view3D ? "btn active" : "btn"}
                onClick={() => setView3D(false)}
              >
                Photo
              </button>
            </div>
          )}
        </div>

        <div className="detail-info">
          <span className="badge">{product.category}</span>
          <h1>{product.title}</h1>
          <p>★ {product.ratingsAverage.toFixed(1)} ({product.ratingsCount} reviews)</p>
          <p className="detail-price">₹{product.price.toLocaleString("en-IN")}</p>
          <p className="detail-desc">{product.description}</p>
          <p>{product.stock > 0 ? `In Stock (${product.stock} left)` : "Out of Stock"}</p>
          <button
            className="btn active"
            disabled={product.stock === 0}
            onClick={handleAddToCart}
          >
            {added ? "Added to Cart!" : "Add to Cart"}
          </button>
        </div>
      </div>

      <div style={{ marginTop: "2.5rem" }}>
        <h3>Customer Reviews</h3>
        {user ? (
          <form onSubmit={handleReviewSubmit} style={{ display: "grid", gap: "0.75rem", maxWidth: "450px", margin: "1rem 0 2rem" }}>
            {reviewMsg && <p style={{ color: "#2563eb" }}>{reviewMsg}</p>}
            <select className="sort-select" value={rating} onChange={(e) => setRating(e.target.value)}>
              <option value="5">5 - Excellent</option>
              <option value="4">4 - Good</option>
              <option value="3">3 - Average</option>
              <option value="2">2 - Poor</option>
              <option value="1">1 - Very Bad</option>
            </select>
            <input
              className="search-input"
              placeholder="Write your review..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              required
            />
            <button type="submit" className="btn active">Submit Review</button>
          </form>
        ) : (
          <p style={{ margin: "0.75rem 0 1.5rem" }}>
            <Link to="/login" style={{ color: "#2563eb" }}>Login</Link> to leave a review.
          </p>
        )}

        <div style={{ display: "grid", gap: "0.75rem" }}>
          {product.reviews?.length === 0 ? (
            <p>No reviews yet.</p>
          ) : (
            product.reviews?.map((r) => (
              <div key={r._id} className="product-card" style={{ padding: "1rem" }}>
                <p><strong>{r.name}</strong> — ★ {r.rating}</p>
                <p style={{ marginTop: "0.25rem", color: "#475569" }}>{r.comment}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}