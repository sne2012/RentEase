import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FaUser, FaUserTie, FaUserShield, FaArrowLeft } from "react-icons/fa";
import Navbar from "../components/Navbar";
import "./role.css";

export default function RoleSelect() {
  const navigate = useNavigate();

  const roles = [
    {
      name: "Tenant",
      icon: <FaUser />,
      path: "/tenant/login",
      desc: "Find your dream home with ease.",
      color: "#3B82F6"
    },
    {
      name: "Agent",
      icon: <FaUserTie />,
      path: "/agent/login",
      desc: "Manage properties and clients.",
      color: "#10B981"
    },
    {
      name: "Owner",
      icon: <FaUserShield />,
      path: "/owner/login",
      desc: "List and rent out your space.",
      color: "#F59E0B"
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.3
      }
    }
  };

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: "spring", stiffness: 100 }
    }
  };

  return (
    <div className="role-page">
      <Navbar />

      {/* Dynamic Background Blobs */}
      <motion.div
        animate={{ x: [0, 80, 0], y: [0, 40, 0], scale: [1, 1.2, 1] }}
        transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
        className="role-bg-blob" style={{ top: '10%', right: '10%', background: 'var(--color-accent)' }}
      />
      <motion.div
        animate={{ x: [0, -60, 0], y: [0, -40, 0], scale: [1, 1.3, 1] }}
        transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
        className="role-bg-blob" style={{ bottom: '15%', left: '10%', background: 'var(--color-primary)' }}
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="role-card-container"
      >
        <motion.h1
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="role-title"
        >
          Join <span>RentEase</span>
        </motion.h1>
        <motion.p
          initial={{ y: -10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="role-subtitle"
        >
          Select your portal to explore intelligent property management
        </motion.p>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="role-grid"
        >
          {roles.map((r, i) => (
            <motion.div
              key={i}
              variants={itemVariants}
              whileHover={{ scale: 1.05, y: -5 }}
              whileTap={{ scale: 0.98 }}
              className="role-option"
              onClick={() => navigate(r.path)}
            >
              <div className="role-shine" />
              <div className="role-icon-wrapper" style={{ boxShadow: `0 10px 20px -5px ${r.color}66` }}>
                {r.icon}
              </div>
              <div className="role-info">
                <h3 className="role-name">{r.name}</h3>
                <p className="role-desc">{r.desc}</p>
              </div>
              <div className="role-select-indicator" style={{ background: r.color }} />
            </motion.div>
          ))}
        </motion.div>

        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="role-back-btn"
          onClick={() => navigate('/')}
        >
          <FaArrowLeft /> Back to Home
        </motion.button>
      </motion.div>
    </div>
  );
}
