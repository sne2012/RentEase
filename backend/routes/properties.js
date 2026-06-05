const express = require('express');
const router = express.Router();
const Property = require('../models/Property');
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const auth = require('../middleware/auth'); // Import centralized auth

const JWT_SECRET = "rentease_secret"; // Should match auth.js

// Multer setup
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});
const upload = multer({ storage });

// @route   POST /api/properties
// @desc    Add a new property
// @access  Private (Owner/Agent)
router.post('/', auth, upload.array('images', 5), async (req, res) => { // Up to 5 images
    try {
        if (req.user.role !== 'owner' && req.user.role !== 'agent') {
            return res.status(403).json({ message: 'Only owners and agents can add properties' });
        }

        const images = req.files.map(file => `/uploads/${file.filename}`);

        // Logic: 
        // If Owner adds: Owner = req.user.id, Agent = null? (Or assign system agent?)
        // If Agent adds: Agent = req.user.id, Owner = ? (For now, let's say Agent IS the "owner" in the schema for simplicity OR we need to let Agent specify owner.)
        // User request: "Agent can Add properties for owners".
        // To keep it simple without a UI for selecting owners:
        // Set Owner = req.user.id (so they have control) AND Agent = req.user.id (for chat routing).

        // Logic: 
        // Owner -> DRAFT
        // Agent -> UNDER_REVIEW (Directly ready for Admin)? Or DRAFT too?
        // User said: "Owner adds -> Agent verifies -> Admin approves".
        // So Owner -> DRAFT.
        // If Agent adds (for owner) -> UNDER_REVIEW (bypasses owner check? or DRAFT?).
        // Let's stick to DRAFT for everyone to be safe, or UNDER_REVIEW for Agent.
        // User request: "Agent updates if required... Agent submits for approval -> UNDER_REVIEW".
        // So initially DRAFT for everyone seems appropriate or allow Agent to specify.
        // Let's set default DRAFT.


        const { title, description, price, location, city, type, amenities, agentId, bhk, bathrooms, furnishing, size } = req.body; // Extract all fields

        const propertyData = {
            title, description, price, location, city, type, amenities: amenities.split(','),
            bhk, bathrooms, furnishing, size,
            images,
            owner: req.user.id,
            // If the user IS an Agent, they are the agent.
            // If the user IS an Owner, they assign an agent (agentId).
            agent: req.user.role === 'agent' ? req.user.id : (agentId || null),
            agentStatus: req.user.role === 'agent' ? 'ACCEPTED' : 'PENDING', // Auto-accept if agent adds it
            status: 'DRAFT' // Explicitly DRAFT
        };

        const property = new Property(propertyData);
        await property.save();
        res.status(201).json(property);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET /api/properties
// @desc    Get all properties (with filters)
// @access  Public
router.get('/', async (req, res) => {
    try {
        const { city, type, minPrice, maxPrice, search, sort } = req.query;
        let query = {};

        // Force LIVE status for public search
        query.status = 'LIVE';

        if (city) query.city = { $regex: city, $options: 'i' };
        if (type) query.type = type;

        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
                { location: { $regex: search, $options: 'i' } },
                { city: { $regex: search, $options: 'i' } }
            ];
        }

        // Price Filtering
        if (minPrice || maxPrice) {
            query.price = {};
            if (minPrice) query.price.$gte = Number(minPrice);
            if (maxPrice) query.price.$lte = Number(maxPrice);
        }

        // Sorting
        let sortQuery = { createdAt: -1 }; // Default: Newest
        if (sort === 'price_asc') sortQuery = { price: 1 };
        if (sort === 'price_desc') sortQuery = { price: -1 };
        if (sort === 'oldest') sortQuery = { createdAt: 1 };

        const properties = await Property.find(query)
            .populate('owner', 'username email')
            .populate('agent', 'username email')
            .sort(sortQuery);

        res.json(properties);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET /api/properties/my-properties
// @desc    Get properties posted by logged in user
// @access  Private
router.get('/my-properties', auth, async (req, res) => {
    try {
        // Return ALL properties for the owner/agent regardless of status
        const properties = await Property.find({
            $or: [{ owner: req.user.id }, { agent: req.user.id }]
        }).populate('agent', 'username').populate('owner', 'username').sort({ createdAt: -1 });
        res.json(properties);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   DELETE /api/properties/:id
// @desc    Delete property
// @access  Private (Owner only)
router.delete('/:id', auth, async (req, res) => {
    try {
        const property = await Property.findById(req.params.id);

        if (!property) return res.status(404).json({ msg: 'Property not found' });

        // Check user: Allow Owner or assigned Agent
        if (property.owner.toString() !== req.user.id &&
            (!property.agent || property.agent.toString() !== req.user.id)) {
            return res.status(401).json({ msg: 'User not authorized' });
        }

        await Property.findByIdAndDelete(req.params.id);

        res.json({ msg: 'Property removed' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   PUT /api/properties/:id
// @desc    Update property details
// @access  Private (Owner/Agent)
router.put('/:id', auth, (req, res, next) => {
    upload.array('images', 5)(req, res, (err) => {
        if (err instanceof multer.MulterError) {
            console.error("MULTER ERROR DETAILS:", err);
            return res.status(400).json({ msg: `Upload Error: ${err.message}`, field: err.field });
        } else if (err) {
            console.error("UNKNOWN UPLOAD ERROR:", err);
            return res.status(500).json({ msg: "Server error during file handling" });
        }
        next();
    });
}, async (req, res) => {
    try {
        console.log("PUT /api/properties/:id Data received:", req.body);
        const { title, description, price, location, city, type, amenities, bhk, bathrooms, furnishing, size } = req.body;

        let property = await Property.findById(req.params.id);
        if (!property) return res.status(404).json({ msg: 'Property not found' });

        // Authorization: Owner or Assigned Agent
        if (property.owner.toString() !== req.user.id &&
            (!property.agent || property.agent.toString() !== req.user.id)) {
            console.log("Authorization failed for user:", req.user.id);
            return res.status(403).json({ msg: 'User not authorized' });
        }

        if (title) property.title = title;
        if (description) property.description = description;
        if (price) property.price = Number(price);
        if (location) property.location = location;
        if (city) property.city = city;
        if (type) property.type = type;

        // Use more robust checks for optional numeric/enum fields
        if (bhk !== undefined && bhk !== "") property.bhk = Number(bhk);
        if (bathrooms !== undefined && bathrooms !== "") property.bathrooms = Number(bathrooms);
        if (furnishing) property.furnishing = furnishing;
        if (size !== undefined && size !== "") property.size = Number(size);

        if (amenities) {
            property.amenities = Array.isArray(amenities) ? amenities : amenities.split(',').map(a => a.trim());
        }

        if (req.files && req.files.length > 0) {
            const newImages = req.files.map(file => `/uploads/${file.filename}`);
            property.images = [...property.images, ...newImages];
        }

        await property.save();
        console.log("Property updated successfully:", property._id);
        res.json(property);
    } catch (err) {
        console.error("PROPERTY UPDATE ERROR:", err);
        res.status(500).send('Server Error');
    }
});

// @route   PUT /api/properties/:id/agent-status
// @desc    Accept/Reject agent assignment
// @access  Private (Assigned Agent)
router.put('/:id/agent-status', auth, async (req, res) => {
    try {
        console.log(`[AGENT-STATUS] Request to update ${req.params.id} to ${req.body.status} by ${req.user.id}`);
        const { status } = req.body; // ACCEPTED or REJECTED
        const property = await Property.findById(req.params.id);

        if (!property) {
            console.log("Property not found");
            return res.status(404).json({ msg: 'Property not found' });
        }

        // precise verification
        console.log(`[AGENT-STATUS] Request to update ${req.params.id} to ${status} by ${req.user.id}`);

        console.log(`[AGENT-STATUS] Found property: ${property.title}, current furnishing: ${property.furnishing}`);

        // Check if agent exists on property
        if (!property.agent) {
            console.log("No agent assigned to this property");
            return res.status(400).json({ msg: 'No agent assigned to property' });
        }

        if (property.agent.toString() !== req.user.id) {
            console.log(`Unauthorized: Property agent ${property.agent} !== User ${req.user.id}`);
            return res.status(403).json({ msg: 'Not authorized' });
        }

        property.agentStatus = status;

        if (status === 'REJECTED') {
            property.agent = undefined;
        }

        try {
            await property.save();
            console.log("Property updated successfully");
            res.json(property);
        } catch (saveErr) {
            console.error("PROPERTY SAVE ERROR details:", saveErr.errors);
            throw saveErr;
        }
    } catch (err) {
        console.error("AGENT STATUS UPDATE ERROR:", err);
        res.status(500).send('Server Error');
    }
});

// @route   PUT /api/properties/:id/status
// @desc    Update property status (Agent/Admin)
// @access  Private
router.put('/:id/status', auth, async (req, res) => {
    try {
        const { status } = req.body;
        const validStatuses = ['DRAFT', 'UNDER_REVIEW', 'PENDING_REVIEW', 'LIVE', 'CHANGES_REQUIRED', 'RENTED'];

        if (!validStatuses.includes(status)) {
            return res.status(400).json({ msg: 'Invalid status' });
        }

        const property = await Property.findById(req.params.id);
        if (!property) return res.status(404).json({ msg: 'Property not found' });

        // Authorization Logic
        // Owner: Can only set to DRAFT (if reverting?) or UNDER_REVIEW (submit for review) logic if we allow owner to submit directly?
        // User Flow: "Agent submits property for approval". "Owner adds -> Agent verifies".
        // So generally Owner doesn't change status unless we want "Submit to Agent".
        // Let's allow Owners to set status if needed? No, strict flow says Agent verifies.

        // Agent: Can set to UNDER_REVIEW (from DRAFT?). Can set to CHANGES_REQUIRED (if they reject owner's draft? No, Agent *edits* it).
        // Admin: Can set to LIVE, CHANGES_REQUIRED.

        if (req.user.role === 'admin') {
            // Admin can set anything basically
            property.status = status;
        } else if (req.user.role === 'agent') {
            // Agent can submit for review (PENDING_REVIEW) or DRAFT?
            if (status === 'PENDING_REVIEW' || status === 'UNDER_REVIEW' || status === 'DRAFT') {
                property.status = status;
            } else {
                return res.status(403).json({ msg: 'Agents can only submit for review' });
            }
        } else if (req.user.role === 'owner') {
            // Maybe Owner can reset to DRAFT if they want to pull it back?
            // Or if they fix changes?
            if (status === 'DRAFT') {
                property.status = status;
            } else {
                return res.status(403).json({ msg: 'Owners cannot change status directly' });
            }
        } else {
            return res.status(403).json({ msg: 'Unauthorized' });
        }

        await property.save();
        res.json(property);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET /api/properties/:id
// @desc    Get property by ID
// @access  Public (limited) / Private
router.get('/:id', async (req, res) => {
    try {
        const property = await Property.findById(req.params.id)
            .populate('owner', 'username email')
            .populate('agent', 'username email');

        if (!property) return res.status(404).json({ msg: 'Property not found' });

        // View Tracking & Preference Learning Logic
        const trackView = async (userId) => {
            try {
                const user = await User.findById(userId);
                if (user && user.role === 'tenant') {
                    // Update View History (keep last 50)
                    user.viewHistory.unshift({ propertyId: property._id });
                    if (user.viewHistory.length > 50) user.viewHistory.pop();

                    // Learn Preferences
                    if (!user.preferences.locations.includes(property.location)) {
                        user.preferences.locations.push(property.location);
                    }
                    if (!user.preferences.propertyTypes.includes(property.type)) {
                        user.preferences.propertyTypes.push(property.type);
                    }
                    // Adjust Budget Range
                    user.preferences.budgetMin = Math.min(user.preferences.budgetMin || property.price, property.price * 0.8);
                    user.preferences.budgetMax = Math.max(user.preferences.budgetMax || property.price, property.price * 1.2);

                    await user.save();
                }
            } catch (e) { console.error("View Tracking Error:", e); }
        };

        // Increment Global Views (Non-blocking)
        try {
            property.views = (property.views || 0) + 1;
            await property.save();
        } catch (e) {
            console.error("View count increment failed:", e.message);
        }

        const token = req.header('x-auth-token');
        let decoded = null;
        if (token) {
            try { decoded = jwt.verify(token, JWT_SECRET); } catch (e) { }
        }

        // If LIVE, anyone can see, but track if logged in
        if (property.status === 'LIVE') {
            if (decoded) trackView(decoded.id);
            return res.json(property);
        }

        // If NOT LIVE, verify token and ownership
        if (!decoded) return res.status(401).json({ msg: 'Authorization required for non-live properties' });

        // Allow Admin, Owner, or Assigned Agent
        if (decoded.role === 'admin' ||
            property.owner._id.toString() === decoded.id ||
            (property.agent && property.agent._id.toString() === decoded.id)) {
            return res.json(property);
        }

        return res.status(403).json({ msg: 'Not authorized to view this property' });
    } catch (err) {
        if (err.kind === 'ObjectId') return res.status(404).json({ msg: 'Property not found' });
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET /api/properties/admin/pending
// @desc    Get properties pending approval (UNDER_REVIEW)
// @access  Private (Admin only)
router.get('/admin/pending', auth, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ msg: 'Access denied' });
        }
        const properties = await Property.find({ status: { $in: ['UNDER_REVIEW', 'PENDING_REVIEW'] } }).populate('owner', 'username email').populate('agent', 'username');
        res.json(properties);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
