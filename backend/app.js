import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";

import env from "./config/env.js";
import prisma from "./lib/prisma.js";

import authRoutes from "./routes/authRoutes.js";
import problemRoutes from "./routes/problemRoutes.js";
import submissionRoutes from "./routes/submissionRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import discussionRoutes from "./routes/discussionRoutes.js";
import statsRoutes from "./routes/statsRoutes.js";
import errorMiddleware, { notFoundHandler } from "./middleware/errorMiddleware.js";

const app = express();

app.disable("x-powered-by");
if (env.trustProxy > 0) app.set("trust proxy", env.trustProxy);

app.use(helmet());
app.use(
    cors({
        origin(origin, callback) {
            // Requests without an Origin header (curl, server-to-server, same-origin) are allowed.
            if (!origin || env.corsOrigins.includes(origin.replace(/\/+$/, ""))) return callback(null, true);
            return callback(new Error("CORS_NOT_ALLOWED"));
        },
        credentials: true,
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    })
);
// API responses are per-user (cookie auth); no CDN or browser cache may keep them.
app.use("/api", (req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
});
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

app.get("/api/health", async (req, res) => {
    let database = "ok";
    try {
        await prisma.$queryRaw`SELECT 1`;
    } catch {
        database = "unavailable";
    }
    res.status(database === "ok" ? 200 : 503).json({ success: database === "ok", status: "ok", database });
});

app.use("/api/auth", authRoutes);
app.use("/api/problems", problemRoutes);
app.use("/api/submissions", submissionRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/discussions", discussionRoutes);
app.use("/api/stats", statsRoutes);

app.use("/api", notFoundHandler);
app.use(errorMiddleware);

export default app;
