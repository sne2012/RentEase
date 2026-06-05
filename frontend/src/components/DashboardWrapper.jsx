import React from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "../context/ThemeContext";
import {
  FaHome, FaSearch, FaList, FaUserAlt,
  FaPlusCircle, FaBuilding, FaUsers, FaChartLine,
  FaSun, FaMoon, FaMagic, FaExclamationTriangle
} from "react-icons/fa";
import "../styles/Dashboard.css";

const DashboardWrapper = ({ role, children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();

  const getStoredName = () => {
    const u = localStorage.getItem("username");
    return u && u !== "undefined" ? u : "User";
  };
  const username = getStoredName();
  const storedRole = localStorage.getItem("role");

  React.useEffect(() => {
    if (!username || !storedRole) {
      navigate(`/${role}/login`, { replace: true });
      return;
    }
    if (storedRole !== role) {
      navigate(`/${storedRole}/dashboard`, { replace: true });
    }
  }, [navigate, role, username, storedRole]);

  const handleLogout = () => {
    localStorage.clear();
    navigate(`/${role}/login`, { replace: true });
  };

  const sidebarConfig = {
    tenant: [
      { name: "Overview", icon: <FaHome />, path: "/tenant/dashboard?tab=overview" },
      { name: "My Bookings", icon: <FaList />, path: "/tenant/dashboard?tab=bookings" },
      { name: "Issues", icon: <FaExclamationTriangle />, path: "/tenant/dashboard?tab=issues" },
      { name: "My Profile", icon: <FaUserAlt />, path: "/tenant/dashboard?tab=profile" },
      { name: "Find Home", icon: <FaSearch />, path: "/properties" },
    ],
    owner: [
      { name: "Overview", icon: <FaChartLine />, path: "/owner/dashboard?tab=overview" },
      { name: "Properties", icon: <FaBuilding />, path: "/owner/dashboard?tab=properties" },
      { name: "Bookings", icon: <FaList />, path: "/owner/dashboard?tab=bookings" },
      { name: "Add Asset", icon: <FaPlusCircle />, path: "/add-property" },
      { name: "Market AI", icon: <FaMagic />, path: "/owner/dashboard?tab=insights" },
    ],
    agent: [
      { name: "Overview", icon: <FaChartLine />, path: "/agent/dashboard?tab=overview" },
      { name: "Inventory", icon: <FaBuilding />, path: "/agent/dashboard?tab=properties" },
      { name: "Escrow", icon: <FaList />, path: "/agent/dashboard?tab=bookings" },
      { name: "Assignments", icon: <FaUsers />, path: "/agent/dashboard?tab=assignments" },
      { name: "Market AI", icon: <FaMagic />, path: "/agent/dashboard?tab=insights" },
    ],
    admin: [
      { name: "Statistics", icon: <FaChartLine />, path: "/admin?tab=overview" },
      { name: "User Base", icon: <FaUsers />, path: "/admin?tab=users" },
      { name: "Bookings", icon: <FaList />, path: "/admin?tab=bookings" },
      { name: "Agent List", icon: <FaUserAlt />, path: "/admin?tab=agents" },
      { name: "Complaints", icon: <FaList />, path: "/admin?tab=complaints" },
      { name: "Approvals", icon: <FaPlusCircle />, path: "/admin?tab=approvals" },
      { name: "Recommendation Tuning", icon: <FaMagic />, path: "/admin?tab=ai" },
    ]
  };

  const menuItems = sidebarConfig[role] || [];
  const capitalizedRole = role.charAt(0).toUpperCase() + role.slice(1);

  return (
    <div className={`dashboard-container dashboard-${role}-bg`}>

      {/* Sidebar */}
      <motion.div
        initial={{ x: -280, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ type: "spring", damping: 30, stiffness: 100 }}
        className="sidebar royal-sidebar"
      >
        <div className="sidebar-header">
          <Link to="/" className="sidebar-logo-link" style={{ textDecoration: 'none' }}>
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="sidebar-brand-container"
            >
              <span className="sidebar-logo-badge">RE</span>
              <div className="sidebar-logo-text-group">
                <span className="logo-text">RentEase</span>
                <span className="role-badge">{capitalizedRole} Portal</span>
              </div>
            </motion.div>
          </Link>
          <div className="sidebar-divider" />
        </div>

        <ul className="sidebar-menu">
          {menuItems.map((item, i) => {
            const isActive = (location.pathname + location.search) === item.path ||
              (location.pathname === item.path && !location.search && !item.path.includes('?'));
            return (
              <motion.li
                key={i}
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + (i * 0.1), duration: 0.5, ease: "easeOut" }}
              >
                <Link
                  to={item.path}
                  className={`sidebar-item ${isActive ? 'active' : ''}`}
                  style={{ textDecoration: 'none' }}
                >
                  <span className="sidebar-icon">{item.icon}</span>
                  <span className="sidebar-text">{item.name}</span>
                  {isActive && (
                    <motion.div
                      layoutId="activeTab"
                      className="active-indicator"
                      transition={{ type: "spring", bounce: 0.3, duration: 0.6 }}
                      style={{ background: 'linear-gradient(90deg, transparent, rgba(var(--color-accent-rgb), 0.15))', borderRight: '4px solid var(--color-accent)' }}
                    />
                  )}
                </Link>
              </motion.li>
            );
          })}
        </ul>

        <div className="sidebar-footer">
          {/* Logout moved to top navbar */}
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="main-content">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="top-navbar royal-navbar"
        >
          <div className="navbar-left">
            <h2 className="dashboard-title-role">{capitalizedRole} <span>Portal</span></h2>
          </div>
          <div className="navbar-right">
            <button
              className="theme-toggle-btn royal-btn"
              onClick={toggleTheme}
            >
              {theme === 'light' ? <FaMoon /> : <FaSun />}
            </button>
            <div className="user-profile-summary">
              <div className="user-avatar-mini">{username.charAt(0)}</div>
              <span className="welcome-msg">{username}</span>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="logout-navbar-btn"
              onClick={handleLogout}
            >
              Logout
            </motion.button>
          </div>
        </motion.div>

        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname + location.search}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.4, cubicBezier: [0.16, 1, 0.3, 1] }}
            className="dashboard-content"
          >
            {children || <p>Select an option from the sidebar to get started.</p>}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default DashboardWrapper;

