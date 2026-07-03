const { MongoClient } = require("mongodb");

// Pull the secure connection string from Netlify Environment Variables
const uri = process.env.MONGODB_URI;
const client = new MongoClient(uri);

// Caching the database connection for serverless performance
let cachedDb = null;

async function connectToDatabase() {
    if (cachedDb) return cachedDb;
    await client.connect();
    // Names the database "anaptixi_db" in your cluster
    const db = client.db("anaptixi_db"); 
    cachedDb = db;
    return db;
}

exports.handler = async (event, context) => {
    // Only accept POST requests
    if (event.httpMethod !== "POST") {
        return { statusCode: 405, body: "Method Not Allowed" };
    }

    try {
        const data = JSON.parse(event.body);
        const db = await connectToDatabase();
        // Creates a "members" collection automatically
        const membersCollection = db.collection("members");

        // Check if the generated username already exists
        const existingUser = await membersCollection.findOne({ username: data.username });
        if (existingUser) {
            return {
                statusCode: 400,
                body: JSON.stringify({ success: false, error: "Member already registered." })
            };
        }

        // Insert the new member into the database
        await membersCollection.insertOne(data);

        // Return a success message formatted exactly how your script.js expects
        return {
            statusCode: 200,
            body: JSON.stringify({ success: true, username: data.username })
        };
    } catch (error) {
        return {
            statusCode: 500,
            body: JSON.stringify({ success: false, error: error.message })
        };
    }
};