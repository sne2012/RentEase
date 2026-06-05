require('dotenv').config();
const { GoogleGenerativeAI } = require("@google/generative-ai");

const apiKey = (process.env.GEMINI_API_KEY || "").trim();
const genAI = new GoogleGenerativeAI(apiKey);

async function listModels() {
    try {
        console.log("Fetching models for key:", apiKey.substring(0, 5) + "...");
        // The SDK doesn't have a direct listModels, we have to use the discovery API or just try more names.
        // Actually, let's try a direct fetch to the discovery endpoint.
        const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
        const response = await fetch(url);
        const data = await response.json();

        if (data.error) {
            console.error("API Error:", data.error.message);
            if (data.error.status === 'PERMISSION_DENIED') {
                console.error(">>> YOUR API KEY IS INVALID OR EXPIRED <<<");
            }
        } else {
            console.log("Available Models:");
            data.models?.forEach(m => console.log(`- ${m.name} (Supports: ${m.supportedGenerationMethods.join(', ')})`));
        }
    } catch (error) {
        console.error("Global Error:", error);
    }
}

listModels();
