const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    location: { type: String, required: true },
    city: { type: String, required: true },
    type: {
        type: String,
        required: true
    },
    bhk: { type: Number },
    bathrooms: { type: Number },
    furnishing: {
        type: String
    },
    size: { type: Number }, // in sqft
    status: {
        type: String,
        enum: ['DRAFT', 'UNDER_REVIEW', 'PENDING_REVIEW', 'LIVE', 'CHANGES_REQUIRED', 'RENTED'],
        default: 'DRAFT'
    },
    amenities: [{ type: String }],
    images: [{ type: String }], // Array of image URLs (or base64/paths)
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    agent: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
        // Optional: If agent adds it, they are here. If owner adds, this might be null or owner?
        // Flow: Agent adds -> Agent is here.
    },
    agentStatus: {
        type: String,
        enum: ['PENDING', 'ACCEPTED', 'REJECTED'],
        default: 'PENDING'
    },
    available: { type: Boolean, default: true },
    views: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Property', propertySchema);
