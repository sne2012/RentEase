require('dotenv').config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const Chat = require("./models/Chat");
const User = require("./models/User");

const app = express();
const server = http.createServer(app); // Create HTTP server

// Socket.io Setup
const io = new Server(server, {
    cors: {
        origin: "http://localhost:3000",
        methods: ["GET", "POST"]
    }
});

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads")); // Serve uploaded images

app.use("/api/auth", require("./routes/auth"));
app.use("/api/properties", require("./routes/properties"));
app.use("/api/chat", require("./routes/chat")); // Chat routes
app.use("/api/predict", require("./routes/prediction")); // AI Prediction route
app.use("/api/bookings", require("./routes/bookings")); // Booking route
app.use("/api/payment", require("./routes/payment")); // Payment route
app.use("/api/admin", require("./routes/admin")); // Admin route
app.use("/api/complaints", require("./routes/complaints")); // Complaints route
app.use("/api/users", require("./routes/users")); // User routes (Agents, etc.)
app.use("/api/recommendations", require("./routes/recommendations")); // AI Recommendations
app.use("/api/chatbot", require("./routes/chatbot")); // NLP Chatbot

// Socket Logic
io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    // User joins their personal room and role room
    socket.on("join_user", (userData) => {
        const { userId, role } = userData;
        socket.join(`user_${userId}`);
        // This is the correct ID based on the frontend ChatWidget logic (initSocket uses userId directly)
        socket.join(userId);

        if (role) socket.join(`role_${role}`);

        // Join staff group room if user is admin, agent, or owner
        const staffRoles = ['admin', 'agent', 'owner'];
        if (staffRoles.includes(role)) {
            socket.join('staff_group');
            console.log(`Staff ${userId} (${role}) joined staff_group`);
        }
    });

    // Join a specific chat room
    socket.on("join_room", (roomId) => {
        socket.join(roomId);
        console.log(`User ${socket.id} joined room: ${roomId}`);
    });

    // Typing indicators
    socket.on("typing", (data) => {
        socket.to(data.roomId).emit("user_typing", {
            userId: data.userId,
            username: data.username,
            roomId: data.roomId
        });
    });

    socket.on("stop_typing", (data) => {
        socket.to(data.roomId).emit("user_stop_typing", {
            userId: data.userId,
            roomId: data.roomId
        });
    });

    // Message Reactions
    socket.on("add_reaction", async (data) => {
        const { messageId, userId, emoji, roomId } = data;
        try {
            const chat = await Chat.findById(messageId);
            if (chat) {
                // Remove existing reaction from this user if any
                chat.reactions = chat.reactions.filter(r => r.userId.toString() !== userId);
                chat.reactions.push({ userId, emoji });
                await chat.save();
                io.to(roomId).emit("reaction_updated", { messageId, reactions: chat.reactions });
            }
        } catch (err) { console.error(err); }
    });

    // Handle group messages
    socket.on("send_group_message", async (data) => {
        const { senderId, senderName, message, roomId, propertyId, replyTo } = data;

        try {
            // Mentions extraction
            const usernames = [...message.matchAll(/@(\\w+)/g)].map(m => m[1]);
            let mentions = [];
            if (usernames.length > 0) {
                const users = await User.find({ username: { $in: usernames } });
                mentions = users.map(u => u._id);
            }

            const newChat = new Chat({
                senderId,
                message,
                roomId,
                propertyId,
                replyTo,
                mentions,
                type: 'group'
            });
            await newChat.save();

            const populatedChat = await Chat.findById(newChat._id)
                .populate("senderId", "username")
                .populate("replyTo");

            // Broadcast to everyone in group
            io.to(roomId).emit("receive_group_message", populatedChat);

            // Notification specifically for mentioned users
            if (mentions.length > 0) {
                mentions.forEach(mId => {
                    io.to(mId.toString()).emit("new_mention", {
                        roomId,
                        senderName,
                        message: message.substring(0, 50)
                    });
                });
            }

            // Notification
            socket.to(roomId).emit("new_notification", {
                type: 'group',
                senderName,
                roomId,
                message: message.substring(0, 50)
            });
        } catch (err) {
            console.error("Group Chat Error:", err);
        }
    });

    // Direct messages
    socket.on("send_message", async (data) => {
        let { senderId, receiverId, propertyId, roomId, message, type, replyTo } = data;

        // Fallback for legacy components (like ChatComponent.jsx) that don't send roomId
        if (!roomId && receiverId && senderId) {
            const ids = [senderId, receiverId].sort();
            roomId = propertyId
                ? `prop_${propertyId}_u1_${ids[0]}_u2_${ids[1]}`
                : `chat_u1_${ids[0]}_u2_${ids[1]}`;
        }

        console.log(`[CHAT_DEBUG] Msg from ${senderId} to ${receiverId} in room ${roomId}: ${message}`);

        try {
            if (!roomId) throw new Error("Missing roomId for chat message");

            const newChat = new Chat({
                senderId,
                receiverId,
                propertyId,
                roomId,
                message,
                replyTo,
                type: type || "direct"
            });
            await newChat.save();

            const populatedChat = await Chat.findById(newChat._id)
                .populate("senderId", "username")
                .populate("replyTo");

            // Emit to the room
            io.to(roomId).emit("receive_message", populatedChat);

            // Also notify the receiver in their personal room
            socket.to(receiverId).emit("new_notification", {
                senderId,
                senderName: data.senderName,
                roomId,
                message: message.substring(0, 50)
            });

        } catch (err) {
            console.error("Chat Error:", err);
        }
    });

    // Pin Message
    socket.on("pin_message", async (data) => {
        const { messageId, roomId, unpin } = data;
        try {
            if (!unpin) {
                await Chat.updateMany({ roomId }, { isPinned: false });
            }
            const chat = await Chat.findByIdAndUpdate(messageId, { isPinned: !unpin }, { new: true })
                .populate("senderId", "username");
            io.to(roomId).emit("message_pinned", chat);
        } catch (err) { console.error(err); }
    });

    // Mark as Decision (Staff only)
    socket.on("mark_as_decision", async (data) => {
        const { messageId, roomId, unmark } = data;
        try {
            const chat = await Chat.findByIdAndUpdate(messageId, { isDecision: !unmark }, { new: true })
                .populate("senderId", "username");
            io.to(roomId).emit("decision_made", chat);
        } catch (err) { console.error(err); }
    });

    // Delete message for me
    socket.on("delete_for_me", async (data) => {
        const { messageId, userId } = data;
        try {
            await Chat.findByIdAndUpdate(messageId, { $push: { deletedFor: userId } });
        } catch (err) { console.error(err); }
    });

    // Mark as read
    socket.on("mark_as_read", async (data) => {
        const { messageIds, userId, roomId } = data;
        try {
            await Chat.updateMany(
                { _id: { $in: messageIds }, "readBy.userId": { $ne: userId } },
                { $push: { readBy: { userId, time: new Date() } } }
            );
            socket.to(roomId).emit("messages_read", { messageIds, userId, roomId });
        } catch (err) { console.error(err); }
    });

    socket.on("disconnect", () => {
        console.log("User disconnected");
    });
});

// Connect to MongoDB and ensure admin user exists
mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/rentease")
    .then(async () => {
        console.log("MongoDB connected");
        // TEMP ADMIN SETUP
        try {
            const bcrypt = require('bcryptjs');
            // const User = require('./models/User'); // Removed redundant require
            const exists = await User.findOne({ email: "admin@rentease.com" });
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash("admin123", salt);
            if (exists) {
                exists.password = hashedPassword;
                await exists.save();
                console.log("ADMIN_RESET_SUCCESS");
            } else {
                const admin = new User({
                    username: "Super Admin",
                    email: "admin@rentease.com",
                    password: hashedPassword,
                    role: "admin"
                });
                await admin.save();
                console.log("ADMIN_CREATE_SUCCESS");
            }
        } catch (e) { console.error("ADMIN_SETUP_ERROR", e); }
    })
    .catch(err => console.log(err));

server.listen(5000, () => {
    console.log("Server running on port 5000");
});
