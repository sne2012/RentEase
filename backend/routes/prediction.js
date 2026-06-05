const express = require('express');
const router = express.Router();
const MLR = require('ml-regression').MultivariateLinearRegression;
const fs = require('fs');
const csv = require('csv-parser');
const path = require('path');

const datasetPath = path.join(__dirname, '../dataset.csv');

let mlr;
const x = [];
const y = [];

// Mappings based on CSV analysis
const locationMap = {
    'Navi Mumbai': 1,
    'Powai': 2,
    'Bandra': 3,
    'Thane': 4,
    'Borivali': 5,
    'Andheri': 6
};

const furnishingMap = {
    'Unfurnished': 0,
    'Semi-Furnished': 1,
    'Furnished': 2
};

const typeMap = {
    'PG': 1,
    'Apartment': 2,
    'Independent House': 3
};

// Train model on server start
if (fs.existsSync(datasetPath)) {
    fs.createReadStream(datasetPath)
        .pipe(csv())
        .on('data', (row) => {
            try {
                const size = parseFloat(row.property_size_sqft);
                const locationScore = locationMap[row.location] || 3;
                const bhk = parseFloat(row.bedrooms);
                const bathrooms = parseFloat(row.bathrooms);
                const furnishingScore = furnishingMap[row.furnishing] !== undefined ? furnishingMap[row.furnishing] : 1;
                const amenitiesCount = parseFloat(row.amenities_count);
                const typeScore = typeMap[row.property_type] || 2;

                const rent = parseFloat(row.monthly_rent);

                if (!isNaN(size) && !isNaN(rent)) {
                    x.push([size, locationScore, bhk, bathrooms, furnishingScore, amenitiesCount, typeScore]);
                    y.push([rent]);
                }
            } catch (e) {
                // Skip invalid rows
            }
        })
        .on('end', () => {
            if (x.length > 0) {
                mlr = new MLR(x, y);
                console.log('AI Rent Predictor Model Trained on ' + x.length + ' records.');
            } else {
                console.error('Failed to load dataset for training.');
            }
        });
} else {
    console.error('Dataset not found at:', datasetPath);
}

// @route   POST /api/predict
// @desc    Predict rent price
// @access  Public
router.post('/', (req, res) => {
    try {
        if (!mlr) {
            return res.status(503).json({ msg: 'Model is still training, please try again in a moment.' });
        }

        const { size, location, bhk, bathrooms, furnishing, amenities, type } = req.body;

        // Preprocess Input
        const sizeVal = parseFloat(size) || 0;
        const locationVal = locationMap[location] || 3; // Default if not found
        const bhkVal = parseFloat(bhk) || 1;
        const bathroomsVal = parseFloat(bathrooms) || 1;
        const furnishingVal = furnishingMap[furnishing] !== undefined ? furnishingMap[furnishing] : 1;

        let amenitiesCount = 0;
        if (Array.isArray(amenities)) amenitiesCount = amenities.length;
        else if (typeof amenities === 'string') amenitiesCount = amenities.split(',').filter(a => a.trim().length > 0).length;
        else if (typeof amenities === 'number') amenitiesCount = amenities;

        const typeVal = typeMap[type] || 2;

        const prediction = mlr.predict([sizeVal, locationVal, bhkVal, bathroomsVal, furnishingVal, amenitiesCount, typeVal]);

        // Round to nearest 500 for cleaner look
        let estimatedPrice = Math.round(prediction[0] / 500) * 500;
        if (estimatedPrice < 0) estimatedPrice = 5000; // Min floor

        const rangeLow = Math.floor((estimatedPrice * 0.9) / 500) * 500;
        const rangeHigh = Math.ceil((estimatedPrice * 1.1) / 500) * 500;

        res.json({
            estimatedPrice,
            priceRange: `${rangeLow.toLocaleString()} - ${rangeHigh.toLocaleString()}`
        });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Prediction Error');
    }
});

module.exports = router;
