// netlify/functions/chat.js
exports.handler = async (event, context) => {
    if (event.httpMethod !== "POST") return { statusCode: 405, body: "Method Not Allowed" };

    const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
    const body = JSON.parse(event.body);
    const userMessage = body.message;

    // Google Gemini REST API Endpoint
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`;

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: `You are ANAPTIXI AI, a strictly Christian spiritual assistant aiding a disciple in prayer. Keep answers concise, grounded in scripture, and strictly related to prayer, intercession, or the bible. User asks: ${userMessage}` }] }]
            })
        });

        const data = await response.json();
        const reply = data.candidates[0].content.parts[0].text;

        return {
            statusCode: 200,
            body: JSON.stringify({ reply: reply })
        };
    } catch (error) {
        return { statusCode: 500, body: JSON.stringify({ reply: "Connection failed." }) };
    }
};