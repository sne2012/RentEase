/**
 * RentEase Entity Extractor
 * Extracts relevant entities like Location, Property Type (BHK), Budget, etc.
 */

// Known Locations in the System (Could be dynamic in future)
const LOCATIONS = ["andheri", "bandra", "powai", "thane", "navi mumbai", "borivali", "dadar", "juhu", "worli", "malad", "goregaon"];

// Property Types
const PROPERTY_TYPES = ["1bhk", "2bhk", "3bhk", "4bhk", "1rk", "studio", "pg", "apartment", "villa", "house"];

const entityExtractor = {
    /**
     * Extracts entities from user text and tokens
     * @param {string[]} tokens 
     * @param {string} text 
     */
    extractEntities: (tokens, text) => {
        let entities = {
            location: null,
            propertyType: null,
            budget: null,
            amenities: []
        };

        const lowerText = text.toLowerCase();

        // 1. Extract Location
        for (const loc of LOCATIONS) {
            // Check multi-word locations (like Navi Mumbai) in raw text first
            if (lowerText.includes(loc)) {
                entities.location = loc; // Normalize case if needed, but for now lowercase is fine
                break;
            }
        }

        // 2. Extract Property Type (BHK)
        // Check tokens for specific BHK patterns
        for (const token of tokens) {
            if (PROPERTY_TYPES.includes(token)) {
                entities.propertyType = token.toUpperCase(); // Normalize: 2bhk -> 2BHK
                break;
            }
        }
        // Fallback: Check for "2 bhk" (separated) in text
        if (!entities.propertyType) {
            const bhkMatch = lowerText.match(/(\d)\s*bhk/);
            if (bhkMatch) {
                entities.propertyType = `${bhkMatch[1]}BHK`;
            }
        }

        // 3. Extract Budget/Price
        // Look for numbers followed by 'k' or just large numbers, or symbols
        // Simple regex for "10k", "20000", "30,000"
        const budgetMatch = text.match(/(₹|rs\.?|inr)?\s*(\d{1,3}(,\d{3})*|\d+)(k)?/i);
        // This is tricky as "2" could be 2BHK. Usually budget follows specific keywords, but let's try basic extraction.
        // Better strategy: Only extract if it looks like a price (large number or has currency)
        if (budgetMatch) {
            let rawNum = budgetMatch[2].replace(/,/g, '');
            let val = parseInt(rawNum);
            if (budgetMatch[4] && budgetMatch[4].toLowerCase() === 'k') {
                val *= 1000;
            }
            // Filter out small numbers that are likely BHK or simple counts (e.g. < 10) unless explicit currency
            if (val > 100 || budgetMatch[1]) {
                entities.budget = val;
            }
        }

        return entities;
    },

    // Helper to get formatted details for response
    formatEntities: (entities) => {
        let parts = [];
        if (entities.propertyType) parts.push(entities.propertyType);
        if (entities.location) parts.push(`in ${entities.location.charAt(0).toUpperCase() + entities.location.slice(1)}`);
        return parts.join(' ');
    }
};

module.exports = entityExtractor;
