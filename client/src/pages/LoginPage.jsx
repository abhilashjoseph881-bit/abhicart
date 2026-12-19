import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

export default function LoginPage() {
  const [mode, setMode] = useState("login"); // "login" | "register" | "otp"
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [error, setError] = useState("");
  const { login, register, verifyOtpLogin } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (mode === "register") {
        await register(name, email, password);
        toast.success("Account created!");
        navigate("/");
      } else if (mode === "login") {
        await login(email, password);
        toast.success("Logged in!");
        navigate("/");
      } else if (mode === "otp") {
        if (!otpSent) {
          await api.post("/auth/send-otp", { email });
          setOtpSent(true);
          toast.success("6-digit OTP sent to your email!");
        } else {
          await verifyOtpLogin(email, otp);
          toast.success("Logged in with OTP!");
          navigate("/");
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || "Authentication failed");
    }
  };

  return (
    <div className="container" style={{ maxWidth: "420px" }}>
      <form
        onSubmit={handleSubmit}
        className="detail-layout"
        style={{ gridTemplateColumns: "1fr", gap: "1rem" }}
      >
        <h2>
          {mode === "register"
            ? "Create Account"
            : mode === "otp"
            ? "Login with Email OTP"
            : "Login"}
        </h2>

        {error && <p style={{ color: "crimson" }}>{error}</p>}

        {mode === "register" && (
          <input
            className="search-input"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        )}

        <input
          className="search-input"
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={mode === "otp" && otpSent}
          required
        />

        {mode !== "otp" && (
          <input
            className="search-input"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        )}

        {mode === "otp" && otpSent && (
          <input
            className="search-input"
            placeholder="Enter 6-digit OTP"
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            required
          />
        )}

        <button type="submit" className="btn active">
          {mode === "register"
            ? "Register"
            : mode === "otp"
            ? otpSent
              ? "Verify & Login"
              : "Send OTP"
            : "Login"}
        </button>

        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          {mode !== "otp" ? (
            <button
              type="button"
              className="btn"
              onClick={() => {
                setMode("otp");
                setOtpSent(false);
                setError("");
              }}
            >
              Use Email OTP
            </button>
          ) : (
            <button
              type="button"
              className="btn"
              onClick={() => {
                setMode("login");
                setOtpSent(false);
                setOtp("");
                setError("");
              }}
            >
              Use Password
            </button>
          )}

          <button
            type="button"
            className="btn"
            onClick={() => {
              setMode(mode === "register" ? "login" : "register");
              setOtpSent(false);
              setError("");
            }}
          >
            {mode === "register" ? "Back to Login" : "Create Account"}
          </button>
        </div>

        <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.5rem" }}>
          <button
            type="button"
            className="btn"
            onClick={() =>
              login("demo@AbhiCart.com", "password123").then(() => navigate("/"))
            }
          >
            Demo Customer
          </button>
          <button
            type="button"
            className="btn"
            onClick={() =>
              login("admin@AbhiCart.com", "password123").then(() => navigate("/admin"))
            }
          >
            Demo Admin
          </button>
        </div>
      </form>
    </div>
  );
}