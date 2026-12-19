import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { cartCount } = useCart();
  const { user, logout } = useAuth();
  const [dark, setDark] = useState(() => localStorage.getItem("theme") === "dark");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

  return (
    <nav className="navbar">
      <Link to="/" className="logo">AbhiCart</Link>
      <div className="nav-links" style={{ alignItems: "center" }}>
        <Link to="/">Products</Link>
        <Link to="/cart">Cart ({cartCount})</Link>
        {user ? (
          <>
            <Link to="/orders">Orders</Link>
            <Link to="/wishlist">Wishlist</Link>
            {user.role === "admin" && <Link to="/admin">Admin</Link>}
            <span style={{ color: "#94a3b8" }}>Hi, {user.name}</span>
            <button onClick={logout} className="btn" style={{ padding: "0.25rem 0.6rem" }}>
              Logout
            </button>
          </>
        ) : (
          <Link to="/login">Login</Link>
        )}
        <button
          onClick={() => setDark((d) => !d)}
          className="btn"
          style={{ padding: "0.25rem 0.6rem" }}
          title="Toggle dark mode"
        >
          {dark ? "☀️ Light" : "🌙 Dark"}
        </button>
      </div>
    </nav>
  );
}