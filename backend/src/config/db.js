import mongoose from 'mongoose';

mongoose.set('strictQuery', true);

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI, {
            maxPoolSize: Number(process.env.MONGO_POOL_SIZE) || 20,
            serverSelectionTimeoutMS: 10_000,
            socketTimeoutMS: 45_000,
        });

        console.log("✅ MongoDB Connected Successfully");
    } catch (err) {
        console.error("❌ MongoDB Connection Failed");
        console.error(err.message);

        process.exit(1);
    }
};

export const disconnectDB = () => mongoose.connection.close(false);

export const isDBReady = () => mongoose.connection.readyState === 1;

export default connectDB;
