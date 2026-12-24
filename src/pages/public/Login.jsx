import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, HeartPulse, ArrowLeft } from "lucide-react";

import API from "../../services/api";
import "./Auth.css";

function Login() {
  const navigate = useNavigate();

  const handleBack = () => {
    navigate("/");
  };

  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Update input values
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // Handle login form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!formData.email || !formData.password) {
      setError("Please fill in all fields");
      return;
    }

    try {
      setLoading(true);

      // Send login details to backend
      const response = await API.post(
        "/auth/login",
        formData
      );

      const { token, user } = response.data;

      // Store login information
      sessionStorage.setItem("token", token);
      sessionStorage.setItem("user", JSON.stringify(user));

      // Redirect based on user role
      if (user.role === "admin") {
        navigate("/admin/dashboard");
      } else {
        navigate("/patient/dashboard");
      }

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <button
        type="button"
        className="auth-back-btn"
        onClick={handleBack}
      >
        <ArrowLeft size={18} />
        Back
      </button>

      <div className="auth-card">

        <Link to="/" className="auth-logo">
          <HeartPulse size={30} />
          <span>QueueLess</span>
        </Link>

        <h2>Welcome Back!</h2>

        <p className="auth-subtitle">
          Login to manage your appointments
          and track your queue.
        </p>

        {error && (
          <div className="auth-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          {/* Email */}
          <div className="auth-input-group">

            <label>Email Address</label>

            <div className="auth-input-wrapper">
              <Mail size={18} />

              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
              />
            </div>

          </div>

          {/* Password */}
          <div className="auth-input-group">

            <label>Password</label>

            <div className="auth-input-wrapper">
              <Lock size={18} />

              <input
                type="password"
                name="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="current-password"
              />
            </div>

          </div>

          {/* Login button */}
          <button
            type="submit"
            className="auth-submit-btn"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>

        </form>

        <p className="auth-switch">
          Don't have an account?
          <Link to="/register"> Register</Link>
        </p>

        <Link to="/" className="auth-home-link">
          Back to Home
        </Link>

      </div>

    </div>
  );
}

export default Login;