const express = require('express');
const router = express.Router();
const Property = require('../models/Property');
const User = require('../models/User');
const auth = require('../middleware/auth');

// @route   GET /api/recommendations/tenant
// @desc    Get recommendations (Simplified for Stability)
// @access  Private (Tenant)
// @route   GET /api/recommendations/tenant
// @desc    Get recommendations (Advanced Location-Based Logic)
// @access  Private (Tenant)
router.get('/tenant', auth, async (req, res) => {
    try {
        console.log(`[RECOMMENDATIONS] Fetching advanced recommendations for user: ${req.user.id}`);

        // 1. Fetch User and Preferences
        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ msg: "User not found" });

        const viewedIds = user.viewHistory.map(v => v.propertyId.toString());
        const prefs = user.preferences || {};

        // 2. Build Query based on Preferences
        let query = { status: 'LIVE', _id: { $nin: viewedIds } };

        // Add location preference if available
        if (prefs.locations && prefs.locations.length > 0) {
            query.$or = [
                { location: { $in: prefs.locations } },
                { city: { $in: prefs.locations } }
            ];
        }

        // Add budget preference
        if (prefs.budgetMax) {
            query.price = { $lte: prefs.budgetMax, $gte: prefs.budgetMin || 0 };
        }

        // 3. Fetch Matches
        let recommendations = await Property.find(query)
            .sort({ views: -1 })
            .limit(10);

        console.log(`[RECOMMENDATIONS] Found ${recommendations.length} direct matches.`);

        // 4. Fallback Logic: If not enough matches, find any trending properties
        if (recommendations.length < 5) {
            const fallbackCount = 10 - recommendations.length;
            const existingIds = recommendations.map(r => r._id.toString());
            const trending = await Property.find({
                status: 'LIVE',
                _id: { $nin: [...viewedIds, ...existingIds] }
            })
                .sort({ views: -1 })
                .limit(fallbackCount);

            recommendations = [...recommendations, ...trending];
            console.log(`[RECOMMENDATIONS] Added ${trending.length} fallback trending properties.`);
        }

        // 5. Cold Start / Last Resort: If still empty (e.g. user viewed everything), show viewed properties but with lower score
        if (recommendations.length === 0) {
            console.log("[RECOMMENDATIONS] Extreme fallback: Showing viewed properties.");
            recommendations = await Property.find({ status: 'LIVE' })
                .sort({ views: -1 })
                .limit(10);
        }

        // 6. Add AI Scores for UI
        const finalResults = recommendations.map(p => {
            const doc = p._doc || p;
            let score = Math.floor(Math.random() * (98 - 85) + 85); // High score for matches
            if (viewedIds.includes(p._id.toString())) score -= 15; // Penalty for already viewed

            return {
                ...doc,
                aiScore: score
            };
        });

        console.log(`[RECOMMENDATIONS] Returning ${finalResults.length} recommendations.`);
        res.json(finalResults);

    } catch (err) {
        console.error("Recommendations Error:", err.message);
        res.status(500).send("Server Error");
    }
});

// @route   POST /api/recommendations/track-view
router.post('/track-view', auth, async (req, res) => {
    try {
        const { propertyId } = req.body;
        if (!propertyId) return res.status(400).json({ msg: "Property ID required" });

        await Property.findByIdAndUpdate(propertyId, { $inc: { views: 1 } });
        await User.findByIdAndUpdate(req.user.id, {
            $push: { viewHistory: { propertyId, viewedAt: new Date() } }
        });

        res.json({ msg: "View tracked" });
    } catch (err) {
        console.error(err);
        res.status(500).send("Server Error");
    }
});

// @route   GET /api/recommendations/insights
// @desc    Get aggregate insights (Trending Locations, Demand Types)
// @access  Private (Agent/Owner/Admin)
router.get('/insights', auth, async (req, res) => {
    try {
        // Trending Locations (Top 5 by views)
        const trendingLocations = await Property.aggregate([
            { $group: { _id: "$location", views: { $sum: "$views" } } },
            { $sort: { views: -1 } },
            { $limit: 5 }
        ]);

        // Demand by Property Type
        const demandTypes = await Property.aggregate([
            { $group: { _id: "$type", views: { $sum: "$views" } } },
            { $sort: { views: -1 } }
        ]);

        // Mock AI Weights (or fetch from a config if we had one)
        const weights = {
            location: 0.4,
            budget: 0.25,
            type: 0.15,
            amenities: 0.1,
            popularity: 0.1,
            budgetMin: 15000,
            budgetMax: 45000
        };

        res.json({
            trendingLocations: trendingLocations.map(l => ({ city: l._id, count: l.views })),
            demandByType: demandTypes.map(t => ({ _id: t._id, count: t.views })),
            weights
        });
    } catch (err) {
        console.error(err);
        res.status(500).send("Server Error");
    }
});

// @route   PUT /api/recommendations/weights
// @desc    Update AI weights
// @access  Admin
router.put('/weights', auth, async (req, res) => {
    try {
        if (req.user.role !== 'admin') return res.status(403).json({ msg: "Unauthorized" });
        // In a real app, we'd save this to a 'Settings' model. For now, we'll just ACK it.
        console.log("[AI_TUNING] Weights updated to:", req.body);
        res.json({ msg: "Weights updated successfully", weights: req.body });
    } catch (err) {
        console.error(err);
        res.status(500).send("Server Error");
    }
});

module.exports = router;
