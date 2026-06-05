const nlpService = require('../nlp/nlpService');

const intentClassifier = require('../nlp/intentClassifier');

const entityExtractor = require('../nlp/entityExtractor');

const Property = require('../models/Property');

const MLR = require('ml-regression').MultivariateLinearRegression;

const fs = require('fs');

const csv = require('csv-parser');

const path = require('path');



// --- Load ML Model (Duplicating logic for independent module stability) ---

let mlrModel;

const datasetPath = path.join(__dirname, '../dataset.csv');

const x = [], y = [];



// Mappings (Same as prediction.js to ensure consistency)

const locationMap = { 'Navi Mumbai': 1, 'Powai': 2, 'Bandra': 3, 'Thane': 4, 'Borivali': 5, 'Andheri': 6 };

const typeMap = { 'PG': 1, 'Apartment': 2, 'Independent House': 3 };

const furnishingMap = { 'Unfurnished': 0, 'Semi-Furnished': 1, 'Furnished': 2 };



if (fs.existsSync(datasetPath)) {

    fs.createReadStream(datasetPath)

        .pipe(csv())

        .on('data', row => {

            try {

                // Parse logic same as prediction.js

                const size = parseFloat(row.property_size_sqft);

                const loc = locationMap[row.location] || 3;

                const bhk = parseFloat(row.bedrooms);

                const bath = parseFloat(row.bathrooms);

                const furn = furnishingMap[row.furnishing] !== undefined ? furnishingMap[row.furnishing] : 1;

                const amen = parseFloat(row.amenities_count);

                const typ = typeMap[row.property_type] || 2;

                const rent = parseFloat(row.monthly_rent);

                if (!isNaN(size) && !isNaN(rent)) {

                    x.push([size, loc, bhk, bath, furn, amen, typ]);

                    y.push([rent]);

                }

            } catch (e) { }

        })

        .on('end', () => {

            if (x.length > 0) {

                mlrModel = new MLR(x, y);

                console.log('[Chatbot] ML Model trained successfully.');

            }

        });

}



// --- Controller Actions ---



const handleRentPrediction = async (entities) => {

    if (!mlrModel) return "I'm sorry, my brain (AI Model) is currently loading. Please ask me in a moment!";



    // Defaults if entities missing

    const size = 600; // Default avg size

    const locationVal = entities.location ? (locationMap[entities.location.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')] || 3) : 3;

    const bhkVal = entities.propertyType ? parseFloat(entities.propertyType) : 1;

    const bathroomsVal = 1;

    const furnishingVal = 1;

    const amenitiesVal = 5;

    const typeVal = 2; // Apartment



    const prediction = mlrModel.predict([size, locationVal, bhkVal, bathroomsVal, furnishingVal, amenitiesVal, typeVal]);

    let price = Math.round(prediction[0] / 500) * 500;

    if (price < 5000) price = 5000;



    const low = (price * 0.9).toLocaleString();

    const high = (price * 1.1).toLocaleString();



    let response = `Estimated rent for a ${entities.propertyType || '1BHK'} in ${entities.location || 'Mumbai'} is ₹${low} - ₹${high} per month.`;

    response += "\n(Based on market trends, amenities, and location)";

    return response;

};



const handlePropertySearch = async (entities) => {

    let query = { status: 'LIVE' };



    // Location Filter

    if (entities.location) {

        query.$or = [

            { city: { $regex: entities.location, $options: 'i' } },

            { location: { $regex: entities.location, $options: 'i' } }

        ];

    }



    // BHK/Type Filter

    if (entities.propertyType) {

        // user might say '2bhk', db might store 'Apartment' or we check BHK field if it exists?

        // Property model has 'bhk' field (Number).

        const bhkMatch = entities.propertyType.match(/(\d)/);

        if (bhkMatch) {

            query.bhk = parseInt(bhkMatch[1]);

        }

    }



    // Budget Filter

    if (entities.budget) {

        query.price = { $lte: entities.budget };

    }



    const properties = await Property.find(query).limit(3).select('title price location city images type bhk');



    if (properties.length === 0) {

        return "I couldn't find any properties matching your criteria right now. Try a broader search?";

    }



    // Format response with some property details

    // The Frontend will handle rich display if we send structured data, but for now we send text + data payload

    return {

        text: `Here are some properties I found for you${entities.location ? ' in ' + entities.location : ''}:`,

        data: properties,

        type: 'property_list'

    };

};



const handleFAQ = (intent, entities = {}, originalMessage = '') => {

    switch (intent) {

        case 'booking_help':

            return "To book a property, simply click on the 'Book Now' button on any property details page. The owner will be notified of your interest.";

        case 'login_register_help':

            return "You can register as a Tenant, Owner, or Agent from the home page. Click 'Login/Register' and verify your email to get started.";

        case 'payment_help':

            return "RentEase supports secure online payments via Credit Card, UPI, and Net Banking. Payments are held in escrow until lease confirmation.";

        case 'greeting':

            return "I am RentEase AI, your advanced AI assistant! I can help you with absolutely anything - from finding properties and predicting rents to answering general knowledge questions, just like ChatGPT. What would you like to know?";

        case 'conversation':

            // Let Gemini handle all conversation responses now

            return null; // This will be handled by Gemini

        default:

            return "I can help you with property searches, rent estimation, and answer any general questions you might have. Feel free to ask me anything!";

    }

};



const geminiService = require('../nlp/geminiService');



exports.processMessage = async (req, res) => {

    try {

        const { message } = req.body;

        if (!message) return res.status(400).json({ reply: "Please say something!" });



        // 1. Try Gemini AI first (with fail-safe)

        const aiResponse = await geminiService.analyzeMessage(message);



        let intent, entities, reply, data = null, type = 'text';



        if (aiResponse) {

            intent = aiResponse.analysis.intent;

            entities = aiResponse.analysis.entities;

            reply = aiResponse.reply;



            console.log(`[AI-CHAT] Msg: "${message}" | Intent: ${intent} | Entities:`, entities);



            // Execute database/logic actions based on AI-extracted intent

            if (intent === 'PROPERTY_SEARCH') {

                const searchResult = await handlePropertySearch(entities);

                if (typeof searchResult !== 'string') {

                    data = searchResult.data;

                    type = searchResult.type;

                    // If no properties found, the handlePropertySearch returns a string, handled above

                } else {

                    reply = searchResult; // "I couldn't find any properties..."

                }

            } else if (intent === 'RENT_PREDICTION') {

                reply = await handleRentPrediction(entities);

            }

            // For GREETING and GENERAL_CHAT, 'reply' from Gemini is already set and good to go.



        } else {

            // 2. FALLBACK to Basic Rule-based NLP if AI fails or no key

            const tokens = nlpService.preprocess(message);

            intent = intentClassifier.predictIntent(tokens, message);

            entities = entityExtractor.extractEntities(tokens, message);



            console.log(`[FALLBACK-CHAT] Msg: "${message}" | Intent: ${intent} | Entities:`, entities);



            switch (intent) {

                case 'rent_prediction':

                    reply = await handleRentPrediction(entities);

                    break;

                case 'property_search':

                    const result = await handlePropertySearch(entities);

                    if (typeof result === 'string') reply = result;

                    else { reply = result.text; data = result.data; type = result.type; }

                    break;

                case 'booking_help':

                case 'login_register_help':

                case 'payment_help':

                case 'greeting':

                case 'general_faq':

                case 'conversation':

                    reply = handleFAQ(intent, entities, message);

                    break;

                default:

                    reply = "I'm here to help you with finding properties and answering questions about RentEase! Feel free to ask me about property searches, rent predictions, or anything else you'd like to know.";

            }

        }



        res.json({

            reply,

            intent,

            entities,

            data,

            type

        });



    } catch (err) {

        console.error("[Chatbot Error]", err);

        res.status(500).json({ reply: "My brain encountered an error. Please try again later." });

    }

};

