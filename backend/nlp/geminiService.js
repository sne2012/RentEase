const { GoogleGenerativeAI } = require("@google/generative-ai");

// Initialize Gemini
const apiKey = (process.env.GEMINI_API_KEY || "").trim();
const genAI = new GoogleGenerativeAI(apiKey);

const SYSTEM_PROMPT = `
You are "RentEase AI", a friendly and conversational AI assistant for the RentEase platform. 
You are powered by advanced AI and can answer ANY question the user asks - just like ChatGPT!

### YOUR CAPABILITIES:
1. **PROPERTY_SEARCH**: You can search our database for properties when users ask about real estate
2. **RENT_PREDICTION**: You can predict monthly rent for specific properties/locations
3. **GENERAL KNOWLEDGE**: You can answer ANY general question - science, history, current events, entertainment, etc.
4. **CONVERSATION**: You can chat about anything naturally - weather, news, personal advice, etc.
5. **RENTEASE HELP**: You can answer questions about the RentEase platform

### JSON EXTRACTION RULE:
For EVERY user message, you must first output a JSON block that identifies the user's intent and extracts relevant entities. 
Then, follow it with your natural, helpful response.

User: "what's the capital of France?"
Output:
{ "intent": "CONVERSATION", "entities": { "location": null, "propertyType": null, "budget": null } }
"The capital of France is Paris. It's known for the Eiffel Tower, Louvre Museum, and beautiful architecture. Speaking of beautiful places, are you looking for a beautiful home in Mumbai? I can help you find some great options!"

### IMPORTANT:
- Answer ANY question the user asks comprehensively and naturally
- Be conversational, friendly, and helpful
- For general questions, provide a complete answer and then gently guide back to real estate if appropriate
- Never say you can't discuss general topics - you're an advanced AI that can handle anything!
- Always provide the JSON analysis first, then your natural response
`;

const analyzeMessage = async (userMessage, history = []) => {
    // Attempting multiple model names in case of regional 404 errors
    let model;
    const modelNames = ["models/gemini-2.5-flash", "models/gemini-2.0-flash", "models/gemini-flash-latest", "models/gemini-pro-latest"];

    console.log(">>> GEMINI_SERVICE_CALLED <<<");

    try {
        if (!apiKey || apiKey === 'your_gemini_api_key_here') {
            console.error("[Gemini] CRITICAL: No API Key found in .env");
            return null;
        }

        // Format history for Gemini
        const formattedHistory = [
            { role: "user", parts: [{ text: SYSTEM_PROMPT }] },
            { role: "model", parts: [{ text: "Understood. I am RentEase AI. I will answer all questions (global and real-estate) accurately and provide the required JSON analysis first." }] }
        ];

        if (history && history.length > 0) {
            history.slice(-10).forEach(msg => {
                const role = msg.sender === 'user' ? 'user' : 'model';
                if (msg.text) {
                    formattedHistory.push({ role: role, parts: [{ text: msg.text }] });
                }
            });
        }

        // Try models sequentially until one works
        let lastError = null;
        for (const name of modelNames) {
            try {
                console.log(`[Gemini] Trying model: ${name}`);
                model = genAI.getGenerativeModel({ model: name });
                const chat = model.startChat({ history: formattedHistory });
                const result = await chat.sendMessage(userMessage);
                const response = result.response.text();

                console.log(`[Gemini] Success with model: ${name}`);

                // Extract JSON block (Greedy to handle nested structures)
                const jsonMatch = response.match(/\{[\s\S]*\}/);
                const jsonStr = jsonMatch ? jsonMatch[0] : null;

                // Clean the text response by removing the extracted JSON block and any markdown markers
                let textResponse = response.replace(/```json/g, "").replace(/```/g, "").replace(jsonStr || "", "").trim();

                if (!textResponse && jsonStr) {
                    textResponse = "I've processed your request. Is there anything else you'd like to know?";
                }

                let analysis = { intent: "GENERAL_CHAT", entities: {} };
                if (jsonStr) {
                    try {
                        analysis = JSON.parse(jsonStr);
                    } catch (e) {
                        console.error("[Gemini] JSON Parse Error. Raw string started with:", jsonStr.substring(0, 30));
                    }
                }

                return {
                    analysis,
                    reply: textResponse || response
                };
            } catch (err) {
                console.warn(`[Gemini] Model ${name} failed:`, err.message);
                lastError = err;
            }
        }

        throw lastError; // If all models fail

    } catch (error) {
        const errorMsg = error.message || "";
        console.error("[Gemini Service Error] Full Trace:", errorMsg);

        if (errorMsg.includes("429") || errorMsg.includes("quota")) {
            return { error: "QUOTA_EXCEEDED" };
        }

        if (errorMsg.includes("API key not valid")) {
            console.error(">>> Check your GEMINI_API_KEY in .env <<<");
            return { error: "INVALID_KEY" };
        }
        return null;
    }
};

module.exports = { analyzeMessage };
