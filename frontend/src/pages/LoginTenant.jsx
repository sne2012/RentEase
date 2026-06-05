import React, { useState } from "react";

import { useNavigate } from "react-router-dom";
import { useSocket } from "../context/SocketContext";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import Navbar from "../components/Navbar";

const TenantLogin = () => {
  const navigate = useNavigate();
  const { initSocket } = useSocket();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, role: "tenant" }),
      });
      const data = await res.json();
      if (res.ok) {
        if (data.role !== 'tenant') {
          setError(`This account is registered as an ${data.role.toUpperCase()}. Please use the correct login portal.`);
          return;
        }
        localStorage.setItem("userId", data.id);
        localStorage.setItem("username", data.username);
        localStorage.setItem("role", data.role);
        localStorage.setItem("token", data.token);
        localStorage.setItem("email", data.email);
        initSocket();
        navigate("/");
      } else {
        setError(data.msg || "Invalid email or password");
      }
    } catch (err) {
      console.error("Login Error:", err);
      setError("Server error. Please try again.");
    }
  };

  return (
    <div className="auth-page-tenant-login">
      <Navbar />
      <div className="auth-card">
        <div className="auth-header">
          <h2>Tenant Login</h2>
          <p>Welcome back! Please enter your details.</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="input-field">
            <label>Email Address</label>
            <input
              placeholder="e.g. john@example.com"
              name="email"
              type="email"
              onChange={handleChange}
              value={formData.email}
            />
          </div>

          <div className="input-field">
            <label>Password</label>
            <div className="input-wrapper">
              <input
                placeholder="••••••••"
                name="password"
                type={showPassword ? "text" : "password"}
                onChange={handleChange}
                value={formData.password}
              />
              <span
                className="password-toggle-icon"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </span>
            </div>
          </div>

          {error && <div className="auth-error">{error}</div>}

          <button className="btn-primary auth-btn">Login to Account</button>
        </form>

        <div className="auth-footer">
          Don't have an account?{" "}
          <span onClick={() => navigate("/tenant/register")}>Register as Tenant</span>
        </div>
      </div>
    </div>
  );
};

export default TenantLogin;
