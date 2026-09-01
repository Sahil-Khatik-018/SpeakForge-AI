import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import errorHandler from './middleware/errorHandler.js';
import authRoutes from "./routes/auth.routes.js";

const app = express();

app.use(express.json()); // Parse incoming JSON request bodies and make the parsed data available through req.body.
app.use(express.urlencoded({extended: true})); // Parse URL-encoded form data and support nested objects through the extended query-string parser.
app.use(cors()); // Enable Cross-Origin Resource Sharing so the API can accept requests from different origins.
app.use(helmet()); // Add security-focused HTTP headers to help protect the Express application against common web vulnerabilities.


app.use(morgan("dev")); // Log incoming HTTP requests, including the method, URL, status code, response time, and response size, in development format.

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "SpeakForge API is running."
    });
});

app.use("/api/auth", authRoutes);

app.use(errorHandler);

export default app;