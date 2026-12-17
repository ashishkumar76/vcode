import "dotenv/config";

const toBool = (value, fallback) => {
    if (value === undefined || value === "") return fallback;
    return ["1", "true", "yes", "on"].includes(String(value).toLowerCase());
};

const toInt = (value, fallback) => {
    const n = Number.parseInt(value, 10);
    return Number.isFinite(n) ? n : fallback;
};

const nodeEnv = process.env.NODE_ENV || "development";
const isProduction = nodeEnv === "production";

// CORS_ORIGINS (comma separated) takes precedence; FRONTEND_URL is kept for
// backwards compatibility with the original project.
const corsOrigins = (process.env.CORS_ORIGINS || process.env.FRONTEND_URL || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean);

// TRUST_PROXY: "false" | "true" (= 1 hop) | a number of proxy hops.
// Vercel rewrite -> Render load balancer -> app is 2 hops.
const parseTrustProxy = (value, fallback) => {
    if (value === undefined || value === "") return fallback;
    const n = Number.parseInt(value, 10);
    if (String(n) === String(value).trim() && n >= 0) return n;
    return toBool(value, false) ? 1 : 0;
};

const sameSiteRaw = (process.env.COOKIE_SAME_SITE || "lax").toLowerCase();
const cookieSameSite = ["lax", "strict", "none"].includes(sameSiteRaw) ? sameSiteRaw : "lax";

const env = {
    nodeEnv,
    isProduction,
    isTest: nodeEnv === "test",
    port: toInt(process.env.PORT, 5000),

    databaseUrl: process.env.DATABASE_URL,

    jwtSecret: process.env.JWT_SECRET,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || "1d",

    corsOrigins,
    trustProxy: parseTrustProxy(process.env.TRUST_PROXY, isProduction ? 1 : 0),

    cookie: {
        sameSite: cookieSameSite,
        // SameSite=None is only accepted by browsers together with Secure.
        secure: cookieSameSite === "none" ? true : toBool(process.env.COOKIE_SECURE, isProduction),
        domain: process.env.COOKIE_DOMAIN || undefined,
        maxAgeMs: toInt(process.env.COOKIE_MAX_AGE_MS, 24 * 60 * 60 * 1000),
    },

    judge0: {
        baseUrl: (process.env.JUDGE0_BASE_URL || "https://ce.judge0.com").replace(/\/+$/, ""),
        authToken: process.env.JUDGE0_AUTH_TOKEN?.trim() || "",
        rapidApiKey: process.env.JUDGE0_RAPIDAPI_KEY?.trim() || "",
        rapidApiHost: process.env.JUDGE0_RAPIDAPI_HOST?.trim() || "",
        requestTimeoutMs: toInt(process.env.JUDGE0_TIMEOUT_MS, 15000),
        languageIds: {
            cpp: toInt(process.env.JUDGE0_CPP_ID, 105),
            java: toInt(process.env.JUDGE0_JAVA_ID, 91),
            python: toInt(process.env.JUDGE0_PYTHON_ID, 109),
            javascript: toInt(process.env.JUDGE0_JAVASCRIPT_ID, 102),
        },
    },

    maxTestCasesPerProblem: toInt(process.env.MAX_TEST_CASES_PER_PROBLEM, 10),

    rateLimit: {
        enabled: toBool(process.env.RATE_LIMIT_ENABLED, true),
        authMax: toInt(process.env.RATE_LIMIT_AUTH_MAX, 20),
        executionMax: toInt(process.env.RATE_LIMIT_EXECUTION_MAX, 30),
    },
};

export const assertRequiredEnv = () => {
    const missing = [];
    if (!env.databaseUrl) missing.push("DATABASE_URL");
    if (!env.jwtSecret) missing.push("JWT_SECRET");

    if (missing.length) {
        throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
    }

    if (env.isProduction && env.jwtSecret.length < 32) {
        throw new Error("JWT_SECRET must be at least 32 characters in production.");
    }
};

export default env;
