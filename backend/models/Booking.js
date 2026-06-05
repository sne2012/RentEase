const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({
    propertyId: { type: mongoose.Schema.Types.ObjectId, ref: "Property", required: true },
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    agentId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    bookingDate: { type: Date, default: Date.now },
    startDate: { type: Date, required: true },
    status: { type: String, enum: ["pending", "confirmed", "rejected"], default: "pending" },
    paymentStatus: { type: String, enum: ["pending", "paid"], default: "pending" },
    handoverStatus: { type: String, enum: ["waiting", "processing", "completed"], default: "waiting" },
    amount: { type: Number, required: true }
});

module.exports = mongoose.model("Booking", bookingSchema);
