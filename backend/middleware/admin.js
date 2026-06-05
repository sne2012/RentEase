const jwt = require("jsonwebtoken");
const User = require("../models/User");
const JWT_SECRET = "rentease_secret";

module.exports = async function (req, res, next) {
    // Get token from header
    const token = req.header("x-auth-token");

    // Check if not token
    if (!token) {
        return res.status(401).json({ msg: "No token, authorization denied" });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;

        // DB Check for Blocked Status & Role
        const user = await User.findById(decoded.id);
        if (!user) return res.status(401).json({ msg: "User not found" });

        if (user.status === 'blocked') {
            return res.status(403).json({ msg: "Account blocked by Admin" });
        }

        if (user.role !== 'admin') {
            return res.status(403).json({ msg: "Access denied. Admins only." });
        }

        next();
    } catch (err) {
        console.error(`Admin Auth Error: ${err.message} | URL: ${req.originalUrl} | Token start: ${token ? token.substring(0, 10) + '...' : 'NONE'}`);
        res.status(401).json({ msg: "Token is not valid" });
    }
};
