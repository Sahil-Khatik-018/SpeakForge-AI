import dotenv from 'dotenv';
import app from './app.js';
import connectDB from './config/db.js';

dotenv.config() // Load environment variables from the .env file into process.env so application configuration and sensitive credentials can be accessed securely without hardcoding them in the source code.

console.log(process.env.MONGODB_URI)

const PORT = process.env.PORT || 5000;

await connectDB();

app.listen(PORT, () => {
    console.log(`🚀 SpeakForge API running on port ${PORT}`);
});