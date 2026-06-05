const geminiService = require('./nlp/geminiService');

async function testGemini() {
    try {
        console.log('Testing Gemini API...');
        const result = await geminiService.analyzeMessage('who won the last cricket world cup');
        console.log('Gemini Response:', JSON.stringify(result, null, 2));
    } catch (error) {
        console.error('Gemini Error:', error.message);
    }
}

testGemini();
