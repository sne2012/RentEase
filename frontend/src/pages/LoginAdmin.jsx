import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSocket } from "../context/SocketContext";
import { useTheme } from "../context/ThemeContext";
import "../styles/Auth.css";
import { FaEye, FaEyeSlash, FaSun, FaMoon } from "react-icons/fa";

const LoginAdmin = () => {
    const navigate = useNavigate();
    const { initSocket } = useSocket();
    const { theme, toggleTheme } = useTheme();
    const [formData, setFormData] = useState({ email: "", password: "" });
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");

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
                body: JSON.stringify({ ...formData, role: "admin" }),
            });
            const data = await res.json();
            if (res.ok) {
                if (data.role !== 'admin') {
                    setError("Unauthorized access");
                    return;
                }
                localStorage.setItem("userId", data.id);
                localStorage.setItem("username", data.username);
                localStorage.setItem("role", "admin");
                localStorage.setItem("token", data.token);
                initSocket();
                navigate("/admin");
            } else {
                setError(data.msg || data.message || "Invalid email or password");
            }
        } catch (err) {
            setError("Server error. Please try again.");
        }
    };

    return (
        <div className="auth-page-admin-login">
            <div className="absolute top-6 right-6">
                <button
                    onClick={toggleTheme}
                    className="w-10 h-10 flex items-center justify-center rounded-xl bg-surface border border-border text-main cursor-pointer transition-all hover:scale-105 shadow-sm"
                    style={{
                        background: 'var(--color-surface)',
                        border: '1px solid var(--glass-border)',
                        color: 'var(--color-text-main)',
                        width: '40px', height: '40px',
                        borderRadius: '12px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        cursor: 'pointer',
                        position: 'absolute', top: '20px', right: '20px'
                    }}
                    title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
                >
                    {theme === 'light' ? <FaMoon size={18} /> : <FaSun size={18} />}
                </button>
            </div>
            <div className="auth-card">
                <div className="auth-header">
                    <h2>Admin Portal</h2>
                    <p>Secure access for platform administrators</p>
                </div>

                <form className="auth-form" onSubmit={handleSubmit} noValidate>
                    <div className="input-field">
                        <label>Email Address</label>
                        <input
                            placeholder="admin@example.com"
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

                    <button className="primary-btn auth-btn">Login to Dashboard</button>

                    <div className="auth-footer">
                        Return to <span>Home</span>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default LoginAdmin;
