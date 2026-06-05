/**
 * RentEase Intent Classifier
 * Determines the user's intent based on keywords and patterns in the tokens.
 */

const intents = {
    RENT_PREDICTION: "rent_prediction",
    PROPERTY_SEARCH: "property_search",
    BOOKING_HELP: "booking_help",
    LOGIN_REGISTER_HELP: "login_register_help",
    PAYMENT_HELP: "payment_help",
    GENERAL_FAQ: "general_faq",
    GREETING: "greeting",
    CONVERSATION: "conversation",
    UNKNOWN: "unknown"
};

// Keyword weights for scoring
const KEYWORD_SCORES = {
    rent_prediction: ["rent", "price", "cost", "predict", "estimate", "much", "fare", "value", "prediction"],
    property_search: ["flat", "apartment", "house", "pg", "bhk", "bedroom", "find", "search", "available", "near", "looking"],
    booking_help: ["book", "reserve", "schedule", "visit", "appointment"],
    login_register_help: ["login", "signin", "register", "signup", "account", "password", "create"],
    payment_help: ["pay", "payment", "card", "online", "transaction", "money"],
    greeting: ["hi", "hello", "hey", "good", "morning", "evening", "afternoon", "who", "are", "you", "assistant", "bot", "help", "greet", "hiiie", "hiii", "heya", "hola", "sup", "yo", "hie", "hiee", "heyy", "heyya", "hii", "helo", "hlo"],
    general_faq: ["how", "work", "process", "guide", "about", "safe", "secure", "free", "platform", "website", "system"],
    conversation: ["date", "time", "weather", "today", "now", "what", "when", "where", "why", "news", "current", "happening", "tell", "me", "about"]
};

// Specific phrases that strongly indicate an intent
const PHRASE_MATCHES = {
    "how much rent": intents.RENT_PREDICTION,
    "predict rent": intents.RENT_PREDICTION,
    "rental price": intents.RENT_PREDICTION,
    "show me": intents.PROPERTY_SEARCH,
    "find flats": intents.PROPERTY_SEARCH,
    "available flats": intents.PROPERTY_SEARCH,
    "how to book": intents.BOOKING_HELP,
    "how to register": intents.LOGIN_REGISTER_HELP,
    "how to pay": intents.PAYMENT_HELP,
    "who are you": intents.GREETING,
    "who r u": intents.GREETING,
    "your name": intents.GREETING,
    "tell me about you": intents.GREETING,
    "what is this": intents.GENERAL_FAQ,
    "what's the date": intents.CONVERSATION,
    "what's today's date": intents.CONVERSATION,
    "what time is it": intents.CONVERSATION,
    "how's the weather": intents.CONVERSATION,
    "hiiie": intents.GREETING,
    "hiie": intents.GREETING,
    "heyy": intents.GREETING,
    "hiee": intents.GREETING,
    "hie": intents.GREETING,
    "yo": intents.GREETING,
    "sup": intents.GREETING,
    "helo": intents.GREETING
};

const intentClassifier = {
    predictIntent: (tokens, originalText) => {
        const lowerText = originalText.toLowerCase();
        console.log(`[IntentClassifier] Predicting for: "${originalText}"`);

        // 1. Check Exact Phrase Matches
        for (const [phrase, intent] of Object.entries(PHRASE_MATCHES)) {
            if (lowerText.includes(phrase)) return intent;
        }

        // 2. Keyword Scoring
        let scores = {};
        for (const [intent, keywords] of Object.entries(KEYWORD_SCORES)) {
            scores[intent] = 0;
            keywords.forEach(keyword => {
                if (tokens.includes(keyword)) scores[intent] += 1;
            });
        }

        // 3. Find Max
        let bestIntent = intents.UNKNOWN;
        let maxScore = 0;
        for (const [intent, score] of Object.entries(scores)) {
            if (score > maxScore) {
                maxScore = score;
                bestIntent = intent;
            }
        }

        // Rules
        if (tokens.includes("rent") && (tokens.some(t => !isNaN(t)) || tokens.includes("bhk"))) return intents.RENT_PREDICTION;
        if ((tokens.includes("bhk") || tokens.includes("flat")) && bestIntent === intents.UNKNOWN) return intents.PROPERTY_SEARCH;

        return maxScore > 0 ? bestIntent : intents.UNKNOWN;
    }
};

module.exports = intentClassifier;
