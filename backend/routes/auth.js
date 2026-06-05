// routes/auth.js
const express = require("express");
const router = express.Router();
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const auth = require("../middleware/auth");

// SECRET for JWT
const JWT_SECRET = "rentease_secret";

// ===== REGISTER =====
router.post("/register", async (req, res) => {
  console.log("REQ BODY 👉", req.body);
  try {
    const {
      fullName,
      agencyName,
      email,
      password,
      role,
      mobile,
      city,
      state,
    } = req.body;

    // Validate required fields
    if (!fullName || !email || !password || !role) {
      return res.status(400).json({ msg: "Full Name, Email, Password, and Role are required" });
    }

    // Validate role
    if (!["tenant", "agent", "owner"].includes(role)) {
      return res.status(400).json({ msg: "Invalid role" });
    }

    // Check if email already exists (case-insensitive)
    const existing = await User.findOne({
      email: { $regex: `^${email}$`, $options: "i" },
    });
    if (existing) return res.status(400).json({ msg: "Email already registered" });

    // Hash password
    const hashed = await bcrypt.hash(password, 10);

    // Build user object based on role
    let userData = {
      username: fullName,
      email,
      password: hashed,
      role,
    };

    if (role === "agent") {
      // Add agent-specific fields
      userData = {
        ...userData,
        agencyName: agencyName || "",
        mobile: mobile || "",
        city: city || "",
        state: state || "",
        agentStatus: "PENDING" // Agents must be approved
      };
    }

    if (role === "owner") {
      userData = {
        ...userData,
        mobile: mobile || "",
        city: city || "",
      };
    }

    // Save user to DB
    const user = new User(userData);
    await user.save();

    res.json({
      msg: "Registration successful",
      user: { username: user.username, role: user.role, email: user.email },
    });
  } catch (err) {
    console.error("Register Error:", err);
    res.status(500).json({ msg: "Server error" });
  }
});

// ===== LOGIN =====
// Helper to escape regex special characters
function escapeRegex(text) {
  return text.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');
}

// ===== LOGIN =====
router.post("/login", async (req, res) => {
  try {
    const { email, password, role: requestedRole } = req.body;

    if (!email || !password)
      return res.status(400).json({ msg: "All fields required" });

    // Safe case-insensitive search
    const escapedEmail = escapeRegex(email.trim());
    console.log("DEBUG: Login attempt for:", email.trim(), "Requested Role:", requestedRole);

    const user = await User.findOne({
      email: { $regex: `^${escapedEmail}$`, $options: "i" },
    });

    if (!user) {
      console.log("DEBUG: User not found in DB");
      return res.status(400).json({ msg: "Invalid email or password" });
    }

    // Role Verification
    if (requestedRole && user.role !== requestedRole) {
      console.log(`DEBUG: Role mismatch. User role: ${user.role}, Requested: ${requestedRole}`);
      return res.status(401).json({ msg: `Access denied. This account is registered as a ${user.role.toUpperCase()}. Please use the correct login portal.` });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      console.log("DEBUG: Password mismatch for user:", user.email);
      return res.status(400).json({ msg: "Invalid email or password" });
    }

    console.log("DEBUG: Login success for:", user.email, "Role:", user.role);

    // Block logic
    if (user.status === 'blocked') return res.status(403).json({ msg: "Account blocked by Admin" });

    // Agent Approval Logic
    if (user.role === 'agent' && user.agentStatus !== 'ACTIVE') {
      return res.status(403).json({ msg: `Account is ${user.agentStatus || 'PENDING'}. Please wait for Admin approval.` });
    }

    // JWT token
    const token = jwt.sign(
      { id: user._id, role: user.role },
      JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.json({
      token,
      id: user._id,
      role: user.role,
      username: user.username,
      fullName: user.username, // For backward compatibility
      email: user.email,
    });
  } catch (err) {
    console.error("Login Error:", err);
    res.status(500).json({ msg: "Server error" });
  }
});

// ===== GET CURRENT USER =====
router.get("/me", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) return res.status(404).json({ msg: "User not found" });
    res.json(user);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

module.exports = router;
