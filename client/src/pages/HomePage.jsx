import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const CATEGORIES = ["All", "Electronics", "Clothing", "Footwear", "Accessories", "Home"];

export default function HomePage() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [wishlistIds, setWishlistIds] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setPage(1);
  }, [search, category, sort]);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const { data } = await api.get("/products", {
          params: { search, category, sort, page, limit: 8 },
        });
        setProducts(data.products);
        setPages(data.pages || 1);
      } catch (err) {
        console.error("Failed to fetch products:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [search, category, sort, page]);

  useEffect(() => {
    if (!user) return setWishlistIds([]);
    api
      .get("/auth/wishlist")
      .then(({ data }) => setWishlistIds(data.map((p) => p._id)))
      .catch(() => setWishlistIds([]));
  }, [user]);

  const handleToggleWishlist = async (e, productId) => {
    e.preventDefault();
    if (!user) return toast.error("Login to save favorites");
    try {
      const { data } = await api.post(`/auth/wishlist/${productId}`);
      setWishlistIds(data.wishlist.map((id) => id.toString()));
      toast.success(data.added ? "Added to wishlist!" : "Removed from wishlist");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update wishlist");
    }
  };

  return (
    <div className="container">
      <section className="hero">
        <div>
          <span className="hero-tag">Interactive 3D Store</span>
          <h1>Shop smarter. Inspect in 3D before you buy.</h1>
          <p>
            Explore curated tech, footwear, and everyday essentials with live 3D previews and instant checkout.
          </p>
          <a href="#catalog" className="btn active">
            Explore Collection
          </a>
        </div>
        <model-viewer
          src="https://modelviewer.dev/shared-assets/models/glTF-Sample-Assets/Models/MaterialsVariantsShoe/glTF-Binary/MaterialsVariantsShoe.glb"
          alt="3D Featured Running Sneaker"
          camera-controls
          auto-rotate
          shadow-intensity="1"
          className="hero-model"
        />
      </section>

      <div id="catalog" className="filters">
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
        />

        <div className="category-buttons">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={category === cat ? "btn active" : "btn"}
            >
              {cat}
            </button>
          ))}
        </div>

        <select value={sort} onChange={(e) => setSort(e.target.value)} className="sort-select">
          <option value="">Newest</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>
      </div>

      {loading ? (
        <p>Loading products...</p>
      ) : products.length === 0 ? (
        <p>No products found.</p>
      ) : (
        <>
          <div className="product-grid">
            {products.map((product) => (
              <Link to={`/product/${product._id}`} key={product._id} className="product-card">
                <img src={product.image} alt={product.title} />
                <div className="product-info">
                  <div style={{ display: "flex", gap: "0.4rem", alignItems: "center" }}>
                    <span className="badge">{product.category}</span>
                    {product.modelUrl && (
                      <span className="badge" style={{ background: "#dbeafe", color: "#1d4ed8" }}>
                        3D
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={(e) => handleToggleWishlist(e, product._id)}
                      style={{
                        background: "none",
                        border: "none",
                        fontSize: "1.2rem",
                        cursor: "pointer",
                        marginLeft: "auto",
                      }}
                      title="Toggle wishlist"
                    >
                      {wishlistIds.includes(product._id) ? "❤️" : "🤍"}
                    </button>
                  </div>
                  <h3>{product.title}</h3>
                  <p style={{ fontSize: "0.85rem", color: "#f59e0b", marginTop: "0.25rem" }}>
                    ★ {product.ratingsAverage ? product.ratingsAverage.toFixed(1) : "4.5"}{" "}
                    <span style={{ color: "#64748b" }}>({product.ratingsCount || 0})</span>
                  </p>
                  <p className="price">₹{product.price.toLocaleString("en-IN")}</p>
                </div>
              </Link>
            ))}
          </div>

          {pages > 1 && (
            <div style={{ display: "flex", justifyContent: "center", gap: "1rem", marginTop: "2rem", alignItems: "center" }}>
              <button
                className="btn"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                ← Previous
              </button>
              <span>Page {page} of {pages}</span>
              <button
                className="btn"
                disabled={page >= pages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}