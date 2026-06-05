const express = require("express");
const router = express.Router();
const Chat = require("../models/Chat");
const User = require("../models/User");
const Property = require("../models/Property");
const jwt = require("jsonwebtoken");

const auth = require("../middleware/auth"); // Import centralized auth

// @route   GET api/chat/history/:userId
// @desc    Get chat history with a specific user
// @access  Private
router.get("/history/:receiverId", auth, async (req, res) => {
    try {
        const { roomId } = req.query;
        let query = {};

        if (roomId === 'staff_group') {
            query = { roomId: 'staff_group' };
        } else if (roomId) {
            query = { roomId };
        } else {
            query = {
                $or: [
                    { senderId: req.user.id, receiverId: req.params.receiverId },
                    { senderId: req.params.receiverId, receiverId: req.user.id }
                ]
            };
        }

        const history = await Chat.find(query)
            .sort({ timestamp: 1 })
            .populate("senderId", "username role")
            .populate({
                path: 'replyTo',
                populate: { path: 'senderId', select: 'username' }
            })
            .populate("mentions", "username");
        res.json(history);
    } catch (err) {
        console.error(err);
        res.status(500).json({ msg: "Server Error" });
    }
});

// @route   GET api/chat/contacts
// @desc    Get list of users communicated with
// @access  Private
// @route   GET api/chat/management-rooms
// @desc    Get list of property management rooms (Staff only)
// @access  Private
router.get("/management-rooms", auth, async (req, res) => {
    try {
        const { role, id } = req.user;
        let properties = [];

        if (role === 'admin') {
            properties = await Property.find();
        } else if (role === 'agent') {
            properties = await Property.find({ agent: id, agentStatus: 'ACCEPTED' });
        } else if (role === 'owner') {
            properties = await Property.find({ owner: id });
        } else {
            return res.json([]); // Tenants don't have management rooms
        }

        const rooms = properties.map(p => ({
            _id: `mgmt_${p._id}`,
            username: `Management: ${p.title}`,
            propertyId: p._id,
            roomId: `mgmt_prop_${p._id}`,
            isGroup: true,
            role: 'Management'
        }));

        if (['admin', 'agent', 'owner'].includes(role)) {
            rooms.unshift({
                _id: 'staff_community',
                username: 'Staff Community 🏢',
                roomId: 'staff_group',
                isGroup: true,
                role: 'Global Group'
            });
        }

        res.json(rooms);
    } catch (err) {
        console.error(err);
        res.status(500).send("Server Error");
    }
});

router.get("/contacts", auth, async (req, res) => {
    try {
        const chats = await Chat.find({
            $or: [{ senderId: req.user.id }, { receiverId: req.user.id }],
            type: 'direct'
        })
            .sort({ timestamp: -1 })
            .populate("senderId", "username role")
            .populate("receiverId", "username role");

        const contacts = new Map();

        chats.forEach(chat => {
            if (!chat.senderId || !chat.receiverId) return;

            const otherUser = chat.senderId._id.toString() === req.user.id ? chat.receiverId : chat.senderId;
            if (otherUser) {
                const ids = [req.user.id, otherUser._id.toString()].sort();
                const defaultRoomId = chat.propertyId
                    ? `prop_${chat.propertyId}_u1_${ids[0]}_u2_${ids[1]}`
                    : `chat_u1_${ids[0]}_u2_${ids[1]}`;
                const key = chat.roomId || defaultRoomId;

                if (!contacts.has(key)) {
                    contacts.set(key, {
                        _id: otherUser._id,
                        username: otherUser.username,
                        role: otherUser.role,
                        propertyId: chat.propertyId,
                        roomId: chat.roomId || defaultRoomId
                    });
                }
            }
        });

        res.json(Array.from(contacts.values()));
    } catch (err) {
        console.error(err);
        res.status(500).send("Server Error");
    }
});

module.exports = router;
