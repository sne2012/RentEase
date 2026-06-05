const mongoose = require("mongoose");

const chatSchema = new mongoose.Schema({
    senderId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    receiverId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: false },
    propertyId: { type: mongoose.Schema.Types.ObjectId, ref: "Property", required: false },
    message: { type: String, required: true },
    roomId: { type: String, required: true },
    type: { type: String, enum: ['direct', 'group'], default: 'direct' },
    replyTo: { type: mongoose.Schema.Types.ObjectId, ref: "Chat", default: null },
    reactions: [{
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        emoji: { type: String }
    }],
    readBy: [{
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        time: { type: Date, default: Date.now }
    }],
    isPinned: { type: Boolean, default: false },
    isDecision: { type: Boolean, default: false },
    mentions: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    deletedFor: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    deleted: { type: Boolean, default: false },
    timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Chat", chatSchema);
