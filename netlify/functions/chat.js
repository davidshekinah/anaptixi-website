// netlify/functions/chat.js
exports.handler = async (event, context) => {
    if (event.httpMethod !== "POST") return { statusCode: 405, body: "Method Not Allowed" };

    const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
    if (!GEMINI_API_KEY) {
        return { statusCode: 500, body: JSON.stringify({ reply: "Configuration Error: GEMINI_API_KEY variable is completely missing in Netlify settings." }) };
    }

    try {
        const body = JSON.parse(event.body);
        const userMessage = body.message;

        // Structured Endpoint URL
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`;

        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: `You are ANAPTIXI AI, a strictly Christian spiritual assistant aiding a disciple in prayer. Keep answers concise, grounded in scripture, and strictly related to prayer, intercession, or the bible. User asks: ${userMessage}` }] }]
            })
        });

        if (!response.ok) {
            const errorRaw = await response.text();
            return {
                statusCode: response.status,
                body: JSON.stringify({ reply: `Gemini API Rejected Request: Status ${response.status} - ${errorRaw}` })
            };
        }

        const data = await response.json();
        if (data.candidates && data.candidates[0]?.content?.parts?.[0]?.text) {
            const reply = data.candidates[0].content.parts[0].text;
            return {
                statusCode: 200,
                body: JSON.stringify({ reply: reply })
            };
        } else {
            return {
                statusCode: 500,
                body: JSON.stringify({ reply: "Connection failed: Google returned an empty or unparseable response payload structure." })
            };
        }
    } catch (error) {
        return { statusCode: 500, body: JSON.stringify({ reply: `Serverless Error: ${error.message}` }) };
    }
};