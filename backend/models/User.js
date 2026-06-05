const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  username: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["tenant", "agent", "owner", "admin"], required: true },
  status: { type: String, enum: ["active", "blocked"], default: "active" },
  agentStatus: { type: String, enum: ["PENDING", "ACTIVE", "REJECTED"], default: "ACTIVE" },
  agencyName: { type: String },
  mobile: { type: String },
  city: { type: String },
  state: { type: String },
  preferences: {
    locations: [{ type: String }],
    budgetMin: { type: Number, default: 0 },
    budgetMax: { type: Number, default: 1000000 },
    propertyTypes: [{ type: String }],
    amenities: [{ type: String }]
  },
  viewHistory: [{
    propertyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Property' },
    viewedAt: { type: Date, default: Date.now }
  }]
}, { collection: "user" });

module.exports = mongoose.model("User", userSchema);
