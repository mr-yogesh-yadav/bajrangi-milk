import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaUser,
  FaLock,
  FaPhone,
  FaArrowRight,
  FaEye,
  FaEyeSlash,
  FaArrowLeft,
} from "react-icons/fa";

import "./CustomerLogin.css";

function CustomerLogin() {
  const navigate = useNavigate();

  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "https://bajrangi-milk-backend.onrender.com/api/customer/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ phone, password }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success || !data.token) {
        setError(data.message || "Login failed.");
        return;
      }

      sessionStorage.setItem("customerToken", data.token);
      navigate("/customer/dashboard");
    } catch {
      setError("Unable to connect. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="customer-login-page">
      <div className="customer-login-card">
        <div className="customer-login-icon">
          <FaUser />
        </div>

        <span className="customer-login-label">
          Bajrangi Milk Man
        </span>

        <h1>Customer Login</h1>

        <p className="customer-login-subtitle">
          Login to view your milk history, payments and
          pending balance.
        </p>

        <form onSubmit={handleLogin}>
          <div className="customer-input-group">
            <label htmlFor="customer-phone">
              Mobile Number
            </label>

            <div className="customer-input-box">
              <FaPhone />
              <input
                id="customer-phone"
                type="tel"
                inputMode="numeric"
                autoComplete="username"
                placeholder="Enter 10-digit mobile number"
                value={phone}
                maxLength={10}
                onChange={(e) =>
                  setPhone(
                    e.target.value.replace(/\D/g, "").slice(0, 10)
                  )
                }
                required
              />
            </div>
          </div>

          <div className="customer-input-group">
            <label htmlFor="customer-password">
              Password
            </label>

            <div className="customer-input-box">
              <FaLock />
              <input
                id="customer-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <button
                type="button"
                className="customer-password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

          {error && (
            <div className="customer-login-error" role="alert">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="customer-login-button"
            disabled={loading}
          >
            {loading ? "Signing In..." : "Sign In"}
            {!loading && <FaArrowRight />}
          </button>
        </form>

        <p className="customer-login-help">
          Password nahi mila ya bhool gaye? Bajrangi Milk Man
          owner se contact karein.
        </p>

        <Link to="/" className="customer-back-home">
          <FaArrowLeft /> Back to Home
        </Link>
      </div>
    </div>
  );
}

export default CustomerLogin;