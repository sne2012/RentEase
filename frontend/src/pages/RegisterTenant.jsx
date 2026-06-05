import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import Navbar from "../components/Navbar";
import "../styles/Auth.css";

const TenantRegister = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    mobile: "",
    password: "",
    city: "",
  });
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState("");

  const [showPassword, setShowPassword] = useState(false);

  const validateField = (name, value) => {
    let error = "";
    switch (name) {
      case "fullName":
        if (!/^[A-Za-z\s]+$/.test(value)) error = "Only letters allowed";
        break;
      case "email":
        if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(value))
          error = "Please enter a valid email address";
        break;
      case "mobile":
        if (!/^[0-9]{10}$/.test(value)) error = "Mobile must be 10 digits";
        break;
      case "password":
        if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/.test(value))
          error = "8+ chars, uppercase, lowercase, number & special char";
        break;
      default:
        if (!value) error = "This field is required";
    }
    return error;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setErrors({ ...errors, [name]: validateField(name, value) });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = {};
    Object.keys(formData).forEach((key) => {
      if ((key !== "city" && key !== "mobile") && !formData[key]) {
        newErrors[key] = "This field is required";
      } else {
        const error = validateField(key, formData[key]);
        if (error) newErrors[key] = error;
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      const payload = {
        fullName: formData.fullName,
        email: formData.email,
        password: formData.password,
        role: "tenant",
        mobile: formData.mobile,
        city: formData.city
      };

      const res = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok) {
        setSuccess("Registration successful! Redirecting to login...");
        toast.success("Registration successful");
        setTimeout(() => navigate("/tenant/login"), 2000);
      } else {
        toast.error(data.msg || "Registration failed");
      }
    } catch (err) {
      console.error(err);
      toast.error("Server error");
    }
  };

  return (
    <div className="auth-page-tenant-register">
      <Navbar />
      <div className="auth-card">
        <div className="auth-header">
          <h2>Create Tenant Account</h2>
          <p>Join RentEase and find your next home.</p>
        </div>

        {success && <div className="success-msg" style={{ marginBottom: "1rem" }}>{success}</div>}

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="input-field">
            <label>Full Name</label>
            <input
              placeholder="e.g. John Doe"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
            />
            {errors.fullName && <span className="error" style={{ color: "#ef4444", fontSize: "0.8rem", marginTop: "4px", display: "block" }}>{errors.fullName}</span>}
          </div>

          <div className="input-field">
            <label>Email Address</label>
            <input
              placeholder="john@example.com"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
            />
            {errors.email && <span className="error" style={{ color: "#ef4444", fontSize: "0.8rem", marginTop: "4px", display: "block" }}>{errors.email}</span>}
          </div>

          <div className="input-field">
            <label>Mobile Number</label>
            <input
              placeholder="10-digit number"
              name="mobile"
              value={formData.mobile}
              onChange={handleChange}
            />
            {errors.mobile && <span className="error" style={{ color: "#ef4444", fontSize: "0.8rem", marginTop: "4px", display: "block" }}>{errors.mobile}</span>}
          </div>

          <div className="input-field">
            <label>Password</label>
            <div style={{ position: "relative" }}>
              <input
                placeholder="••••••••"
                name="password"
                type={showPassword ? "text" : "password"}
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
            {errors.password && <span className="error" style={{ color: "#ef4444", fontSize: "0.8rem", marginTop: "4px", display: "block" }}>{errors.password}</span>}
          </div>

          <div className="input-field">
            <label>City</label>
            <input
              placeholder="Your city"
              name="city"
              value={formData.city}
              onChange={handleChange}
            />
            {errors.city && <span className="error" style={{ color: "#ef4444", fontSize: "0.8rem", marginTop: "4px", display: "block" }}>{errors.city}</span>}
          </div>

          <button className="btn-primary auth-btn">Register Account</button>
        </form>

        <div className="auth-footer">
          Already have an account? <span onClick={() => navigate("/tenant/login")}>Login</span>
        </div>
      </div>
    </div>
  );
};

export default TenantRegister;
