import 'dotenv/config';
import { validateEnv } from './config/env.js';

validateEnv();

const { default: app } = await import('./app.js');
const { default: connectDB, disconnectDB } = await import('./config/db.js');
const { getRedis, closeRedis } = await import('./config/redis.js');

const PORT = process.env.PORT || 5000;

await connectDB();
// Older databases required a Google ID on every user. This brings the indexes in line with the model.
const { default: User } = await import('./models/User.js');
await User.syncIndexes();
getRedis();

const server = app.listen(PORT, () => {
    console.log(`🚀 SpeakForge API running on port ${PORT}`);
});

// Keep connections alive longer than typical load balancers (60s), and cap slow requests.
server.keepAliveTimeout = 65_000;
server.headersTimeout = 66_000;
server.requestTimeout = 120_000; // upload + transcription + evaluation can take a while

// Graceful shutdown: stop taking new requests, let in-flight ones finish, then close connections.
let shuttingDown = false;
const shutdown = (signal) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`${signal} received: shutting down gracefully…`);
    const force = setTimeout(() => process.exit(1), 25_000);
    force.unref();
    server.close(async () => {
        await Promise.allSettled([disconnectDB(), closeRedis()]);
        process.exit(0);
    });
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('unhandledRejection', (reason) => {
    console.error('❌ Unhandled promise rejection:', reason);
});
