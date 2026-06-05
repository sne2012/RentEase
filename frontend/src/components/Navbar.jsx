import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaUserCircle, FaSun, FaMoon } from 'react-icons/fa';
import { useTheme } from '../context/ThemeContext';
import '../styles/Home.css';

import { motion } from 'framer-motion';

export default function Navbar() {
    const navigate = useNavigate();
    const { theme, toggleTheme } = useTheme();
    const role = localStorage.getItem("role");
    const username = localStorage.getItem("username");

    const firstLetter = username ? username.charAt(0).toUpperCase() : 'U';

    return (
        <motion.nav
            className="navbar-pro"
            initial={{ y: -100, x: "-50%", opacity: 0 }}
            animate={{ y: 0, x: "-50%", opacity: 1 }}
            transition={{ type: "spring", stiffness: 100, damping: 20 }}
        >
            <Link to="/" style={{ textDecoration: 'none' }}>
                <div className="brand-pro">
                    <div className="brand-logo-box">RE</div>
                    RentEase
                </div>
            </Link>

            <div className="nav-links-pro">
                <Link to="/" className="nav-link-item">Home</Link>
                <Link to="/properties" className="nav-link-item">Properties</Link>
                <a href="#about" className="nav-link-item">About</a>
            </div>

            <div className="nav-actions-pro">
                <button
                    onClick={toggleTheme}
                    className="theme-toggle-btn"
                    title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
                >
                    {theme === 'light' ? <FaMoon /> : <FaSun />}
                </button>

                {!role ? (
                    <>
                        <Link to="/select-role" className="login-link">
                            Login
                        </Link>
                        <Link to="/select-role" className="get-started-btn">
                            Get Started
                        </Link>
                    </>
                ) : (
                    <div
                        onClick={() => navigate(role === 'admin' ? '/admin' : `/${role}/dashboard`)}
                        className="user-avatar-btn"
                        title={`Go to ${role} Dashboard`}
                    >
                        {firstLetter}
                    </div>
                )}
            </div>
        </motion.nav>
    );
}
