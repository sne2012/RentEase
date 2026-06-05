const mongoose = require("mongoose");

const complaintSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    category: { type: String, enum: ["Maintenance Request", "Service Query"], required: true },
    severity: { type: String, enum: ["Low", "Medium", "High"], default: "Low" },
    details: { type: String, required: true },
    status: { type: String, enum: ["open", "resolved"], default: "open" },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Complaint", complaintSchema);
