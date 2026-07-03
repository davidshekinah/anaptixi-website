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
    if (event.httpMethod !== "POST") {
        return { statusCode: 405, body: "Method Not Allowed" };
    }

    try {
        const data = JSON.parse(event.body);
        const db = await connectToDatabase();
        const membersCollection = db.collection("members");

        // Search the database for a matching username and password
        const user = await membersCollection.findOne({ username: data.username, password: data.password });

        if (user) {
            // Remove the password from the object before sending it back to the browser for security
            delete user.password;
            
            return {
                statusCode: 200,
                body: JSON.stringify({ success: true, user: user })
            };
        } else {
            return {
                statusCode: 401,
                body: JSON.stringify({ success: false, error: "Invalid handle or password" })
            };
        }
    } catch (error) {
        return {
            statusCode: 500,
            body: JSON.stringify({ success: false, error: error.message })
        };
    }
};