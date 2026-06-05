import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSocket } from "../context/SocketContext";
import Navbar from "../components/Navbar";
import "../styles/Auth.css";

import { FaEye, FaEyeSlash } from "react-icons/fa";

const LoginAgent = () => {
  const navigate = useNavigate();
  const { initSocket } = useSocket();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, role: "agent" }),
      });
      const data = await res.json();
      if (res.ok) {
        if (data.role !== 'agent') {
          setError(`This account is registered as a ${data.role.toUpperCase()}. Please use the correct login portal.`);
          setLoading(false);
          return;
        }
        localStorage.setItem("token", data.token);
        localStorage.setItem("userId", data.id);
        localStorage.setItem("role", data.role);
        localStorage.setItem("username", data.username);
        localStorage.setItem("email", data.email);
        initSocket();
        navigate("/agent/dashboard", { replace: true });
      } else {
        setError(data.msg || data.message || "Invalid email or password");
      }
    } catch (err) {
      console.error("Login Error:", err);
      setError("Server error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page-agent-login">
      <Navbar />
      <div className="auth-card">
        <div className="auth-header">
          <h2>Agent Access</h2>
          <p>Login to manage your property portfolio.</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <div className="input-field">
            <label>Agent Email</label>
            <input
              type="email"
              name="email"
              placeholder="agent@restease.com"
              value={formData.email}
              onChange={handleChange}
            />
          </div>

          <div className="input-field">
            <label>Password</label>
            <div className="input-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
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

          <button type="submit" className="btn-primary auth-btn" disabled={loading}>
            {loading ? "Verifying..." : "Login to Portal"}
          </button>
        </form>

        <div className="auth-footer">
          New to the portal?{" "}
          <span onClick={() => navigate("/agent/register")}>Join as Agent</span>
        </div>
      </div>
    </div>
  );
};

export default LoginAgent;
