require('dotenv').config();
const { GoogleGenerativeAI } = require("@google/generative-ai");

const apiKey = (process.env.GEMINI_API_KEY || "").trim();
console.log("Checking Gemini Key:", apiKey ? "Present" : "Missing");

const genAI = new GoogleGenerativeAI(apiKey); // SDK doesn't easily support forcing v1 in constructor, but let's try model name with 'models/' prefix which sometimes helps.

async function listModels() {
    try {
        console.log("Fetching available models...");
        // There isn't a direct listModels method in the high-level SDK easily accessible without setup, 
        // but we can try to just generate content with a known model to verify access.

        const models = ["models/gemini-1.5-flash", "models/gemini-pro", "models/gemini-1.0-pro"];

        for (const modelName of models) {
            console.log(`\nTesting model: ${modelName}`);
            try {
                const model = genAI.getGenerativeModel({ model: modelName });
                const result = await model.generateContent("Hello, are you active?");
                console.log(`✅ [SUCCESS] ${modelName} is working!`);
                console.log("Response:", result.response.text());
                return; // Exit after finding first working model
            } catch (error) {
                console.log(`❌ [FAILED] ${modelName}:`, error.message);
            }
        }

    } catch (error) {
        console.error("Global Error:", error);
    }
}

listModels();
