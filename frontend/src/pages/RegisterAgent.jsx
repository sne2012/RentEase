import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import Navbar from "../components/Navbar";
import "../styles/Auth.css";

const AgentRegister = () => {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    agencyName: "",
    email: "",
    mobile: "",
    city: "",
    state: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState("");

  const validateField = (name, value) => {
    if (!value.trim()) return "This field is required";

    switch (name) {
      case "fullName":
      case "agencyName":
        return /^[A-Za-z\s]+$/.test(value)
          ? ""
          : "Only letters allowed";

      case "email":
        return /^[a-zA-Z0-9._%+-]+@gmail\.com$/.test(value)
          ? ""
          : "Email must end with @gmail.com";

      case "mobile":
        return /^[0-9]{10}$/.test(value)
          ? ""
          : "Mobile must be 10 digits";

      case "password":
        return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/.test(value)
          ? ""
          : "Password too weak";

      default:
        return "";
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setErrors({ ...errors, [name]: validateField(name, value) });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    let newErrors = {};
    Object.keys(formData).forEach((key) => {
      const err = validateField(key, formData[key]);
      if (err) newErrors[key] = err;
    });

    if (Object.keys(newErrors).length) {
      setErrors(newErrors);
      return;
    }

    const payload = {
      fullName: formData.fullName,
      email: formData.email,
      password: formData.password,
      role: "agent",
      agencyName: formData.agencyName,
      mobile: formData.mobile,
      city: formData.city,
      state: formData.state,
    };

    try {
      const res = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok) {
        setSuccess("Agent Registered Successfully! Redirecting...");
        toast.success("Agent Registered Successfully");
        setTimeout(() => navigate("/agent/login"), 2000);
      } else {
        toast.error(data.msg || "Registration failed");
      }
    } catch (err) {
      console.error(err);
      toast.error("Server error");
    }
  };

  return (
    <div className="auth-page-agent-register">
      <Navbar />
      <div className="auth-card">
        <div className="auth-header">
          <h2>Agent Registration</h2>
          <p>Join our network of professional agents.</p>
        </div>

        {success && <div className="success-msg" style={{ marginBottom: "1rem" }}>{success}</div>}

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="input-field">
            <label>Full Name</label>
            <input
              name="fullName"
              placeholder="e.g. John Doe"
              value={formData.fullName}
              onChange={handleChange}
            />
            {errors.fullName && <span className="error" style={{ color: "#ef4444", fontSize: "0.8rem", display: "block" }}>{errors.fullName}</span>}
          </div>

          <div className="input-field">
            <label>Agency Name</label>
            <input
              name="agencyName"
              placeholder="e.g. Dream Realty"
              value={formData.agencyName}
              onChange={handleChange}
            />
            {errors.agencyName && <span className="error" style={{ color: "#ef4444", fontSize: "0.8rem", display: "block" }}>{errors.agencyName}</span>}
          </div>

          <div className="input-field">
            <label>Email Address</label>
            <input
              name="email"
              placeholder="agent@example.com"
              type="email"
              value={formData.email}
              onChange={handleChange}
            />
            {errors.email && <span className="error" style={{ color: "#ef4444", fontSize: "0.8rem", display: "block" }}>{errors.email}</span>}
          </div>

          <div className="input-field">
            <label>Mobile Number</label>
            <input
              name="mobile"
              placeholder="10-digit number"
              value={formData.mobile}
              onChange={handleChange}
            />
            {errors.mobile && <span className="error" style={{ color: "#ef4444", fontSize: "0.8rem", display: "block" }}>{errors.mobile}</span>}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            <div className="input-field">
              <label>City</label>
              <input
                name="city"
                placeholder="City"
                value={formData.city}
                onChange={handleChange}
              />
              {errors.city && <span className="error" style={{ color: "#ef4444", fontSize: "0.8rem", display: "block" }}>{errors.city}</span>}
            </div>
            <div className="input-field">
              <label>State</label>
              <input
                name="state"
                placeholder="State"
                value={formData.state}
                onChange={handleChange}
              />
              {errors.state && <span className="error" style={{ color: "#ef4444", fontSize: "0.8rem", display: "block" }}>{errors.state}</span>}
            </div>
          </div>

          <div className="input-field">
            <label>Password</label>
            <div style={{ position: "relative" }}>
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
              />
              <span
                onClick={() => setShowPassword(!showPassword)}
                style={{ position: "absolute", right: "15px", top: "50%", transform: "translateY(-50%)", cursor: "pointer", opacity: 0.7 }}
              >
                {showPassword ? "👁️‍🗨️" : "👁️"}
              </span>
            </div>
            {errors.password && <span className="error" style={{ color: "#ef4444", fontSize: "0.8rem", display: "block" }}>{errors.password}</span>}
          </div>

          <button className="btn-primary auth-btn">Join as Agent</button>
        </form>

        <div className="auth-footer">
          Already have an account? <span onClick={() => navigate("/agent/login")}>Login</span>
        </div>
      </div>
    </div>
  );
};

export default AgentRegister;
