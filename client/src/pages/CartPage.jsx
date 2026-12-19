import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

export default function CartPage() {
  const { cart, updateQty, removeFromCart, clearCart, cartTotal } = useCart();
  const { user } = useAuth();
  const [address, setAddress] = useState("");
  const [coupon, setCoupon] = useState("");
  const [appliedCode, setAppliedCode] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const discount =
    appliedCode === "SAVE10"
      ? Math.round(cartTotal * 0.1)
      : appliedCode === "FLAT200" && cartTotal >= 1000
      ? 200
      : 0;
  const finalTotal = Math.max(cartTotal - discount, 0);

  const handleApplyCoupon = () => {
    const code = coupon.trim().toUpperCase();
    if (code === "SAVE10") {
      setAppliedCode(code);
      toast.success("10% discount applied!");
    } else if (code === "FLAT200" && cartTotal >= 1000) {
      setAppliedCode(code);
      toast.success("₹200 discount applied!");
    } else {
      setAppliedCode("");
      toast.error("Invalid coupon (try SAVE10 or FLAT200 on ₹1,000+)");
    }
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!user) return navigate("/login");
    setError("");

    if (!window.Razorpay) {
      return setError("Razorpay script failed to load. Check client/index.html.");
    }

    try {
      const itemsPayload = cart.map((i) => ({ productId: i._id, quantity: i.quantity }));
      const { data } = await api.post("/orders/create-razorpay-order", {
        items: itemsPayload,
        couponCode: appliedCode,
      });

      const options = {
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        name: "AbhiCart",
        description: "Order Payment",
        order_id: data.razorpayOrderId,
        handler: async (response) => {
          try {
            await api.post("/orders/verify-payment", {
              ...response,
              items: itemsPayload,
              shippingAddress: address,
              couponCode: appliedCode,
            });
            clearCart();
            toast.success("Order placed!");
            navigate("/orders");
          } catch (err) {
            const msg = err.response?.data?.message || "Payment verification failed";
            setError(msg);
            toast.error(msg);
          }
        },
        prefill: { name: user.name, email: user.email },
        theme: { color: "#2563eb" },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      setError(err.response?.data?.message || "Checkout failed");
    }
  };

  if (cart.length === 0) return <div className="container"><h2>Your cart is empty</h2></div>;

  return (
    <div className="container">
      <h2>Shopping Cart</h2>
      {error && <p style={{ color: "crimson", marginTop: "0.5rem" }}>{error}</p>}
      <div style={{ display: "grid", gap: "1rem", marginTop: "1rem" }}>
        {cart.map((item) => (
          <div
            key={item._id}
            className="product-card"
            style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1rem" }}
          >
            <div>
              <h3>{item.title}</h3>
              <p>₹{item.price.toLocaleString("en-IN")}</p>
            </div>
            <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              <button className="btn" onClick={() => updateQty(item._id, item.quantity - 1)}>-</button>
              <span>{item.quantity}</span>
              <button className="btn" onClick={() => updateQty(item._id, item.quantity + 1)}>+</button>
              <button className="btn" onClick={() => removeFromCart(item._id)}>Remove</button>
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={handleCheckout} style={{ marginTop: "2rem", display: "grid", gap: "1rem", maxWidth: "450px" }}>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <input
            className="search-input"
            placeholder="Promo code (e.g. SAVE10)"
            value={coupon}
            onChange={(e) => setCoupon(e.target.value)}
          />
          <button type="button" className="btn" onClick={handleApplyCoupon}>
            Apply
          </button>
        </div>

        {discount > 0 && (
          <p style={{ color: "#16a34a" }}>
            Discount ({appliedCode}): -₹{discount.toLocaleString("en-IN")}
          </p>
        )}

        <h3>Total: ₹{finalTotal.toLocaleString("en-IN")}</h3>

        <input
          className="search-input"
          placeholder="Enter shipping address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          required
        />
        <button type="submit" className="btn active">
          {user ? "Pay & Place Order" : "Login to Checkout"}
        </button>
      </form>
    </div>
  );
}