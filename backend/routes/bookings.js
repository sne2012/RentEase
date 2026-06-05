const express = require("express");
const router = express.Router();
const Booking = require("../models/Booking");
const Property = require("../models/Property");
const auth = require("../middleware/auth");

// @route   POST api/bookings
// @desc    Create a new booking
// @access  Private (Tenant)
router.post("/", auth, async (req, res) => {
    try {
        const { propertyId, ownerId, agentId, startDate, amount, razorpay_payment_id, razorpay_order_id, razorpay_signature } = req.body;
        console.log(`[BOOKING_DEBUG] Data received:`, req.body);
        console.log(`[BOOKING_DEBUG] User ID from token:`, req.user.id);

        // Restriction: Agents and Owners cannot book
        if (req.user.role === 'agent' || req.user.role === 'owner') {
            return res.status(403).json({ msg: "Agents and Owners cannot book properties." });
        }

        // Verify Razorpay Signature
        if (!razorpay_payment_id || !razorpay_order_id || !razorpay_signature) {
             return res.status(400).json({ msg: "Payment verification details missing." });
        }
        
        const crypto = require('crypto');
        const hmac = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'LgyJY4gJrIaYhwXkek9LjHaq');
        hmac.update(razorpay_order_id + "|" + razorpay_payment_id);
        const generated_signature = hmac.digest('hex');

        if (generated_signature !== razorpay_signature) {
             return res.status(400).json({ msg: "Payment verification failed. Invalid signature." });
        }

        const newBooking = new Booking({
            propertyId,
            tenantId: req.user.id,
            ownerId,
            agentId,
            startDate,
            amount,
            paymentStatus: "paid" // Verified via Razorpay
        });

        const booking = await newBooking.save();
        res.json(booking);
    } catch (err) {
        console.error(err.message);
        res.status(500).send("Server Error");
    }
});

// @route   GET api/bookings
// @desc    Get bookings for logged in user (Tenant or Owner)
// @access  Private
router.get("/", auth, async (req, res) => {
    try {
        // Role-based Query Isolation
        let query = {};
        if (req.user.role === 'tenant') {
            query = { tenantId: req.user.id };
        } else if (req.user.role === 'owner') {
            query = { ownerId: req.user.id };
        } else if (req.user.role === 'agent') {
            query = { agentId: req.user.id };
        } else if (req.user.role === 'admin') {
            // Admin sees all? Or nothing here? Let's say Admin sees all for monitoring if needed.
            query = {};
        } else {
            return res.status(403).json({ msg: "Invalid role for viewing bookings" });
        }

        const bookings = await Booking.find(query)
            .populate({
                path: 'propertyId',
                populate: { path: 'agent', select: 'username email' }
            })
            .populate("tenantId", "username email")
            .populate("ownerId", "username email")
            .sort({ bookingDate: -1 });

        res.json(bookings);
    } catch (err) {
        console.error(err.message);
        res.status(500).send("Server Error");
    }
});

// @route   GET api/bookings/:id
// @desc    Get booking by ID
// @access  Private
router.get("/:id", auth, async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id)
            .populate({
                path: 'propertyId',
                populate: { path: 'agent', select: 'username email' }
            })
            .populate("tenantId", "username email")
            .populate("ownerId", "username email")
            .populate("agentId", "username email");

        if (!booking) return res.status(404).json({ msg: "Booking not found" });

        // Authorization: Creator, Recipient, Assigned Agent, or Admin
        const isTenant = booking.tenantId._id.toString() === req.user.id;
        const isOwner = booking.ownerId._id.toString() === req.user.id;
        const isAgent = booking.agentId && booking.agentId._id.toString() === req.user.id;
        const isAdmin = req.user.role === 'admin';

        if (!isTenant && !isOwner && !isAgent && !isAdmin) {
            return res.status(401).json({ msg: "Not authorized to view this booking" });
        }

        res.json(booking);
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') return res.status(404).json({ msg: "Booking not found" });
        res.status(500).send("Server Error");
    }
});

// @route   PUT api/bookings/:id
// @desc    Update booking status (Confirm/Reject)
// @access  Private (Owner)
router.put("/:id", auth, async (req, res) => {
    try {
        const { status } = req.body;
        const booking = await Booking.findById(req.params.id);

        if (!booking) return res.status(404).json({ msg: "Booking not found" });

        // Verify owner or agent
        const isOwner = booking.ownerId.toString() === req.user.id;
        const isAgent = booking.agentId && booking.agentId.toString() === req.user.id;

        if (!isOwner && !isAgent) {
            return res.status(401).json({ msg: "Not authorized" });
        }

        // Logic to revert property status if booking is rejected/cancelled
        if (status === 'rejected' || status === 'cancelled') {
            // Check if it was previously confirmed OR if the property is currently marked as RENTED
            // We can check property status directly to be safe.
            const property = await Property.findById(booking.propertyId);
            if (property && property.status === 'RENTED') {
                property.status = 'LIVE';
                property.available = true;
                await property.save();
                console.log(`[BOOKING] Property ${booking.propertyId} reverted to LIVE (Booking Rejected).`);
            }
        }

        booking.status = status;
        await booking.save();

        // If booking is confirmed, mark property as RENTED
        if (status === 'confirmed') {
            await Property.findByIdAndUpdate(booking.propertyId, { status: 'RENTED', available: false });
            console.log(`[BOOKING] Property ${booking.propertyId} marked as RENTED.`);
        }
        res.json(booking);
    } catch (err) {
        console.error(err.message);
        res.status(500).send("Server Error");
    }
});

// @route   PUT api/bookings/:id/handover
// @desc    Update handover status (Waiting/Processing/Completed)
// @access  Private (Agent)
router.put("/:id/handover", auth, async (req, res) => {
    try {
        const { handoverStatus } = req.body;
        const booking = await Booking.findById(req.params.id);

        if (!booking) return res.status(404).json({ msg: "Booking not found" });

        // Verify agent
        const isAgent = booking.agentId && booking.agentId.toString() === req.user.id;
        const isAdmin = req.user.role === 'admin';

        if (!isAgent && !isAdmin) {
            return res.status(401).json({ msg: "Not authorized to update handover status" });
        }

        const validStatuses = ['waiting', 'processing', 'completed'];
        if (!validStatuses.includes(handoverStatus)) {
            return res.status(400).json({ msg: "Invalid handover status" });
        }

        booking.handoverStatus = handoverStatus;
        await booking.save();

        res.json(booking);
    } catch (err) {
        console.error(err.message);
        res.status(500).send("Server Error");
    }
});

// @route   DELETE api/bookings/:id
// @desc    Delete a booking
// @access  Private (Owner/Agent/Tenant)
router.delete("/:id", auth, async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);
        if (!booking) return res.status(404).json({ msg: "Booking not found" });

        // Authorization: Tenant (creator), Owner (recipient), or Agent (manager)
        const isTenant = booking.tenantId.toString() === req.user.id;
        const isOwner = booking.ownerId.toString() === req.user.id;
        const isAgent = booking.agentId && booking.agentId.toString() === req.user.id;
        const isAdmin = req.user.role === 'admin';

        if (!isTenant && !isOwner && !isAgent && !isAdmin) {
            return res.status(401).json({ msg: "Not authorized to delete this booking" });
        }

        // If booking was confirmed, we MUST revert the property status to LIVE
        if (booking.status === 'confirmed') {
            const property = await Property.findById(booking.propertyId);
            if (property) {
                // Only revert if it's currently RENTED or unavailable? 
                // Let's force it to LIVE just in case.
                property.status = 'LIVE';
                property.available = true;
                await property.save();
                console.log(`[BOOKING] Property ${booking.propertyId} reverted to LIVE (Booking Deleted).`);
            }
        }

        await Booking.findByIdAndDelete(req.params.id);
        res.json({ msg: "Booking deleted" });

    } catch (err) {
        console.error(err.message);
        res.status(500).send("Server Error");
    }
});

// @route   GET api/bookings/property/:propertyId
// @desc    Get bookings for a specific property
// @access  Private
router.get("/property/:propertyId", auth, async (req, res) => {
    try {
        const bookings = await Booking.find({ propertyId: req.params.propertyId });
        res.json(bookings);
    } catch (err) {
        console.error(err.message);
        res.status(500).send("Server Error");
    }
});

module.exports = router;
