const express = require("express");
const router = express.Router();
const User = require("../models/User");
const Property = require("../models/Property");
const Booking = require("../models/Booking");
const admin = require("../middleware/admin");

// @route   GET api/admin/stats
// @desc    Get system statistics
// @access  Admin
router.get("/stats", admin, async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalProperties = await Property.countDocuments();
        const totalBookings = await Booking.countDocuments();
        const totalRevenue = await Booking.aggregate([
            { $match: { status: "confirmed" } },
            { $group: { _id: null, total: { $sum: "$amount" } } }
        ]);

        res.json({
            users: totalUsers,
            properties: totalProperties,
            bookings: totalBookings,
            revenue: totalRevenue[0]?.total || 0
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send("Server Error");
    }
});

// @route   GET api/admin/users
// @desc    Get all users
// @access  Admin
router.get("/users", admin, async (req, res) => {
    try {
        const users = await User.find().select("-password");
        res.json(users);
    } catch (err) {
        console.error(err.message);
        res.status(500).send("Server Error");
    }
});

// @route   GET api/admin/agents
// @desc    Get all agents
// @access  Admin
router.get("/agents", admin, async (req, res) => {
    try {
        const agents = await User.find({ role: "agent" }).select("-password");
        res.json(agents);
    } catch (err) {
        console.error(err.message);
        res.status(500).send("Server Error");
    }
});

// @route   PUT api/admin/users/:id/block
// @desc    Block/Unblock user
// @access  Admin
router.put("/users/:id/block", admin, async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ msg: "User not found" });

        user.status = user.status === "blocked" ? "active" : "blocked";
        await user.save();
        res.json(user);
    } catch (err) {
        console.error(err.message);
        res.status(500).send("Server Error");
    }
});

// @route   PUT api/admin/users/:id/agent-status
// @desc    Approve/Reject Agent
// @access  Admin
router.put("/users/:id/agent-status", admin, async (req, res) => {
    try {
        const { status } = req.body; // ACTIVE or REJECTED
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ msg: "User not found" });

        if (user.role !== 'agent') return res.status(400).json({ msg: "User is not an agent" });

        user.agentStatus = status;
        await user.save();
        res.json(user);
    } catch (err) {
        console.error(err.message);
        res.status(500).send("Server Error");
    }
});

// @route   DELETE api/admin/users/:id
// @desc    Delete user
// @access  Admin
router.delete("/users/:id", admin, async (req, res) => {
    try {
        await User.findByIdAndDelete(req.params.id);
        // Also delete their properties and bookings? 
        // For MVP, just user.
        res.json({ msg: "User removed" });
    } catch (err) {
        console.error(err.message);
        res.status(500).send("Server Error");
    }
});

module.exports = router;
