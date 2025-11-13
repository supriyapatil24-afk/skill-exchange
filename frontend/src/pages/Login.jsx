// frontend/src/pages/Login.jsx - UPDATED WITH DEBUGGING
import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  console.log("🔐 Login page rendered, current user:", user);
  console.log("📍 Location state:", location.state);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    console.log("🔄 Login form submitted:", formData.email);

    const result = await login(formData.email, formData.password);

    console.log("📋 Login result:", result);

    if (result.success) {
      console.log("✅ Login successful, redirecting to dashboard");
      // Get the intended destination or default to dashboard
      const from = location.state?.from?.pathname || "/dashboard";
      navigate(from, { replace: true });
    } else {
      console.log("❌ Login failed:", result.message);
      setError(result.message);
    }

    setLoading(false);
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <h2>Sign In</h2>
        <form onSubmit={handleSubmit} className="auth-form">
          {error && <div className="alert alert-error">{error}</div>}

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              placeholder="Enter your email"
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              placeholder="Enter your password"
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-block"
            disabled={loading}
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <p className="auth-link">
          Don't have an account? <Link to="/register">Sign up</Link>
        </p>

        {/* Demo credentials for testing */}
        <div className="demo-credentials">
          <h4>Demo Accounts (for testing):</h4>
          <p>
            <strong>Account 1:</strong> john@example.com / password123
          </p>
          <p>
            <strong>Account 2:</strong> maria@example.com / password123
          </p>
          <p>
            <strong>Account 3:</strong> sarah@example.com / password123
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
