/**
 * RentEase NLP Preprocessing Service
 * Handles text cleaning, tokenization, stopword removal, and basic lemmatization.
 */

// Common English stopwords to remove
const STOPWORDS = new Set([
    "a", "an", "the", "in", "on", "at", "to", "for", "of", "with", "by",
    "was", "were", "be", "been", "being", "have", "has", "had",
    "do", "does", "did", "may", "might", "must",
    "shall", "i", "he", "she", "it", "we", "they", "me", "him", "her",
    "us", "them", "my", "your", "his", "their", "this", "that", "these", "those",
    "whom", "why", "when", "please", "want", "need"
]);

// Basic Lemmatization Map (Simple stemming for real-estate context)
const LEMMA_MAP = {
    "flats": "flat",
    "apartments": "apartment",
    "homes": "home",
    "houses": "house",
    "renting": "rent",
    "rental": "rent",
    "booking": "book",
    "booked": "book",
    "prices": "price",
    "cost": "price",
    "rates": "price",
    "prediction": "predict",
    "predicting": "predict",
    "location": "area",
    "locality": "area",
    "cities": "city"
};

const nlpService = {
    /**
     * Preprocesses the input text: Lowercase -> Remove Special Chars -> Tokenize -> Remove Stopwords -> Lemmatize
     * @param {string} text 
     * @returns {string[]} Array of processed tokens
     */
    preprocess: (text) => {
        if (!text) return [];

        // 1. Lowercase
        let cleanText = text.toLowerCase();

        // 2. Remove special characters (keep alphanumeric and spaces)
        cleanText = cleanText.replace(/[^a-z0-9\s]/g, "");

        // 3. Tokenize
        let tokens = cleanText.split(/\s+/);

        // 4. Remove Stopwords & 5. Lemmatize
        const processedTokens = tokens
            .filter(token => token && !STOPWORDS.has(token))
            .map(token => LEMMA_MAP[token] || token);

        return processedTokens;
    }
};

module.exports = nlpService;
