const express = require("express");
const router = express.Router();
const Complaint = require("../models/Complaint");
const auth = require("../middleware/auth");
const admin = require("../middleware/admin");

// @route   POST api/complaints
// @desc    Report an issue
// @access  Private (Any user)
router.post("/", auth, async (req, res) => {
    try {
        const { title, category, severity, details } = req.body;
        const newComplaint = new Complaint({
            userId: req.user.id,
            title,
            category,
            severity,
            details
        });
        const complaint = await newComplaint.save();
        res.json(complaint);
    } catch (err) {
        console.error(err.message);
        res.status(500).send("Server Error");
    }
});

// @route   GET api/complaints/me
// @desc    Get user's complaints
// @access  Private
router.get("/me", auth, async (req, res) => {
    try {
        const complaints = await Complaint.find({ userId: req.user.id }).sort({ createdAt: -1 });
        res.json(complaints);
    } catch (err) {
        console.error(err.message);
        res.status(500).send("Server Error");
    }
});

// @route   GET api/complaints
// @desc    Get all complaints
// @access  Admin
router.get("/", admin, async (req, res) => {
    try {
        const complaints = await Complaint.find().populate("userId", "username email").sort({ createdAt: -1 });
        res.json(complaints);
    } catch (err) {
        console.error(err.message);
        res.status(500).send("Server Error");
    }
});

// @route   PUT api/complaints/:id
// @desc    Resolve complaint
// @access  Admin
router.put("/:id", admin, async (req, res) => {
    try {
        const complaint = await Complaint.findById(req.params.id);
        if (!complaint) return res.status(404).json({ msg: "Complaint not found" });

        complaint.status = "resolved";
        await complaint.save();
        res.json(complaint);
    } catch (err) {
        console.error(err.message);
        res.status(500).send("Server Error");
    }
});

module.exports = router;
