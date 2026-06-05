const jwt = require("jsonwebtoken");
const User = require("../models/User");
// Using the string directly or from env. Ideally env.
const JWT_SECRET = "rentease_secret";

module.exports = async function (req, res, next) {
    // Get token from header
    const token = req.header("x-auth-token");

    // Check if not token
    if (!token) {
        return res.status(401).json({ msg: "No token, authorization denied" });
    }

    // Verify token
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;

        // DB Check for Blocked Status
        const user = await User.findById(decoded.id);
        if (!user) {
            return res.status(401).json({ msg: "User not found" });
        }
        if (user.status === 'blocked') {
            return res.status(403).json({ msg: "Account blocked by Admin" });
        }
        // Also check if agent is still APPROVED? User asked for Block check specifically.
        // Let's keep it to Block check for general auth. Agent specific routes can check agentStatus if needed.

        next();
    } catch (err) {
        console.error(`Auth Middleware Error: ${err.message} | URL: ${req.originalUrl} | Token start: ${token ? token.substring(0, 10) + '...' : 'NONE'}`);
        res.status(401).json({ msg: "Token is not valid" });
    }
};
