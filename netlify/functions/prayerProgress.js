// netlify/functions/prayerProgress.js
const { MongoClient } = require("mongodb");

const uri = process.env.MONGODB_URI;
const client = new MongoClient(uri);
let cachedDb = null;

async function connectToDatabase() {
    if (cachedDb) return cachedDb;
    await client.connect();
    const db = client.db("anaptixi_db");
    cachedDb = db;
    return db;
}

exports.handler = async (event, context) => {
    const db = await connectToDatabase();
    const prayerCol = db.collection("prayer_sessions");
    
    // Handle POST: Saving a new session
    if (event.httpMethod === "POST") {
        try {
            const data = JSON.parse(event.body);
            await prayerCol.insertOne({ ...data, timestamp: new Date() });
            return { statusCode: 200, body: JSON.stringify({ success: true }) };
        } catch (error) {
            return { statusCode: 500, body: JSON.stringify({ error: error.message }) };
        }
    }

    // Handle GET: Retrieving Stats
    if (event.httpMethod === "GET") {
        const { user, reqType } = event.queryStringParameters;
        if (!user) return { statusCode: 400, body: "User required" };

        const today = new Date().toISOString().split('T')[0];
        
        if (reqType === 'scheduledToday') {
            const sessions = await prayerCol.find({ username: user, type: 'scheduled', date: today }).toArray();
            const hoursDone = sessions.map(s => s.hour);
            return { statusCode: 200, body: JSON.stringify({ hours: hoursDone }) };
        }

        if (reqType === 'stats') {
            // Fetch today's scheduled
            const dailyCount = await prayerCol.countDocuments({ username: user, type: 'scheduled', date: today });
            
            // Note: Monthly/Yearly calculations require DB aggregation mapping to the current month/year.
            // Simplified calculation here for immediate functionality:
            const currentMonthRegex = new RegExp(`^${today.substring(0, 7)}`); 
            const monthlyCount = await prayerCol.countDocuments({ username: user, type: 'scheduled', date: currentMonthRegex });
            
            const currentYearRegex = new RegExp(`^${today.substring(0, 4)}`);
            const yearlyCount = await prayerCol.countDocuments({ username: user, type: 'scheduled', date: currentYearRegex });

            const dailyPercent = Math.min(100, Math.round((dailyCount / 24) * 100));
            
            // Approximate days passed in month/year to find percentage
            const dayOfMonth = new Date().getDate();
            const monthlyPercent = Math.min(100, Math.round((monthlyCount / (dayOfMonth * 24)) * 100));
            
            // Free flow list
            const freewill = await prayerCol.find({ username: user, type: 'freewill' }).sort({ timestamp: -1 }).limit(10).toArray();

            return {
                statusCode: 200,
                body: JSON.stringify({
                    daily: dailyPercent,
                    monthly: monthlyPercent,
                    yearly: 0, // Simplified: Extend logic based on day-of-year exact math if needed
                    freewill: freewill
                })
            };
        }
    }
};