import { rateLimit, ipKeyGenerator } from "express-rate-limit";
import env from "../config/env.js";

const passthrough = (req, res, next) => next();

const build = (options) =>
    env.rateLimit.enabled
        ? rateLimit({
            standardHeaders: "draft-8",
            legacyHeaders: false,
            message: { success: false, status: 429, message: "Too many requests. Please slow down and try again shortly." },
            ...options,
        })
        : passthrough;

// Login / signup brute-force protection (per IP).
export const authLimiter = build({
    windowMs: 15 * 60 * 1000,
    limit: env.rateLimit.authMax,
    skipSuccessfulRequests: true,
});

// Protects the Judge0 quota (per authenticated user, falling back to IP).
export const executionLimiter = build({
    windowMs: 60 * 1000,
    limit: env.rateLimit.executionMax,
    keyGenerator: (req) => (req.user ? `user:${req.user.id}` : ipKeyGenerator(req.ip)),
});

// General write protection for discussions.
export const writeLimiter = build({
    windowMs: 60 * 1000,
    limit: 20,
    keyGenerator: (req) => (req.user ? `user:${req.user.id}` : ipKeyGenerator(req.ip)),
});
