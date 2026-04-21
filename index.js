import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import helmet from 'helmet';
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import { errorHandler } from './middlewares/errorHandler.js';
import { notFound } from './middlewares/notFound.js';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './utils/swagger.js';
import router from './routes/users.js';
import transactionRouter from './routes/transactions.js';
import categoriesRouter from './routes/categories.js';
import adminRouter from './routes/admin.js';
import path from "path";
import { authorize } from './middlewares/authorize.js';
import { protect } from './middlewares/auth.js';


//Login limiter (STRICT)
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // only 5 attempts
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many login attempts. Try again later.",
        status: 429
    }
});

//Global limiter (GENERAL)
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // 100 requests
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many requests, slow down.",
        status: 429
    }
});


dotenv.config();
const app = express();


app.use(cors({
    origin: true
}));

app.use(helmet({
    crossOriginResourcePolicy: false,
    contentSecurityPolicy: false
}));

app.use(express.json({ limit: "10kb" }));

if (process.env.NODE_ENV === "production") {
    app.use(morgan("combined"));
} else {
    app.use(morgan("dev"));
}


//Apply login limiter FIRST
app.use("/users/login", authLimiter);

//Apply global limiter to everything
app.use(limiter);

// serve uploaded images
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.use('/users', router)
app.use('/transactions', protect, transactionRouter)
app.use('/categories', protect, categoriesRouter)
app.use('/admin', protect, authorize('admin'), adminRouter)
app.use('/docs', protect, authorize('admin'), swaggerUi.serve, swaggerUi.setup(swaggerSpec));


app.get('/', (req, res) => {
    res.send("Here's, your finance tracker.🍧🌮🎉🎂🎊🥰")
})

app.get('/health', (req, res) => {
    res.status(200).json({ status: "ok" });
});

export const connectToMongodb = async () => {
    if (!process.env.MONGO_URI) {
        console.error("❌ MONGO_URI is not defined");
        process.exit(1);
    }

    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('☑️ Connected to MongoDB');
    } catch (error) {
        console.error('❌ Error connecting to MongoDB:', error);
        process.exit(1);
    }
};

process.on("SIGTERM", async () => {
    try {
        console.log("SIGTERM received. Shutting down...");
        await mongoose.disconnect();
    } catch (err) {
        console.error("Error during shutdown:", err);
    } finally {
        process.exit(0);
    }
});

// not found middleware
app.use(notFound)
app.use(errorHandler)


const startServer = async () => {
    try {
        await connectToMongodb();
    } catch (err) {
        console.error("Failed to connect to DB:", err);
        process.exit(1);
    }

    const port = process.env.PORT || 4000;
    app.listen(port, () => {
        console.log(`🚀 Finance API running at http://localhost:${port}`);
    });
};
startServer();

