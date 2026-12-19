import { useEffect, useState } from "react";
import api from "../services/api";

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    api.get("/orders/my-orders").then(({ data }) => setOrders(data));
  }, []);

  return (
    <div className="container">
      <h2>My Orders</h2>
      <div style={{ display: "grid", gap: "1rem", marginTop: "1rem" }}>
        {orders.map((order) => (
          <div key={order._id} className="product-card" style={{ padding: "1rem" }}>
            <p><strong>Status:</strong> {order.orderStatus} | <strong>Total:</strong> ₹{order.totalAmount.toLocaleString("en-IN")}</p>
            <p style={{ fontSize: "0.9rem", color: "#475569" }}>Ship to: {order.shippingAddress}</p>
            <ul style={{ marginTop: "0.5rem", paddingLeft: "1.2rem" }}>
              {order.items.map((item) => (
                <li key={item._id}>{item.title} × {item.quantity}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}