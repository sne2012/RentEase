import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSocket } from "../context/SocketContext";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import Navbar from "../components/Navbar";
import "../styles/Auth.css";

const OwnerLogin = () => {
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
        body: JSON.stringify({ ...formData, role: "owner" }),
      });
      const data = await res.json();
      if (res.ok) {
        if (data.role !== 'owner') {
          setError(`This account is registered as a ${data.role.toUpperCase()}. Please use the correct login portal.`);
          return;
        }
        localStorage.setItem("userId", data.id);
        localStorage.setItem("username", data.username);
        localStorage.setItem("role", data.role);
        localStorage.setItem("token", data.token);
        localStorage.setItem("email", data.email);
        initSocket();
        navigate("/owner/dashboard");
      } else {
        setError(data.msg || "Invalid email or password");
      }
    } catch (err) {
      console.error(err);
      setError("Server error. Please try again.");
    }
  };

  return (
    <div className="auth-page-owner-login">
      <Navbar />
      <div className="auth-card">
        <div className="auth-header">
          <h2>Owner Login</h2>
          <p>Manage your properties and tenant requests.</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="input-field">
            <label>Owner Email</label>
            <input
              placeholder="owner@restease.com"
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

          <button className="btn-primary auth-btn">Login to Portfolio</button>
        </form>

        <div className="auth-footer">
          Not registered yet?{" "}
          <span onClick={() => navigate("/owner/register")}>List your Property</span>
        </div>
      </div>
    </div>
  );
};

export default OwnerLogin;
