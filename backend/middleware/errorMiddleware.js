import { ZodError } from "zod";
import env from "../config/env.js";
import ApiError from "../utils/ApiError.js";

export const notFoundHandler = (req, res, next) => {
    next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
};

const fromKnownError = (err) => {
    if (err instanceof ApiError) return err;

    if (err instanceof ZodError) {
        return ApiError.badRequest(err.issues[0]?.message || "Invalid request");
    }

    // body-parser errors
    if (err?.type === "entity.parse.failed") return ApiError.badRequest("Request body contains invalid JSON.");
    if (err?.type === "entity.too.large") return new ApiError(413, "Request body is too large.");

    // CORS rejection from our origin callback
    if (err?.message === "CORS_NOT_ALLOWED") return ApiError.forbidden("Origin not allowed.");

    // Prisma known request errors
    switch (err?.code) {
        case "P2002": return ApiError.conflict("A record with these details already exists.");
        case "P2003": return ApiError.conflict("This record is referenced by other data and cannot be changed.");
        case "P2025": return ApiError.notFound("The requested record was not found.");
        default: return null;
    }
};

// eslint-disable-next-line no-unused-vars
const errorMiddleware = (err, req, res, next) => {
    const known = fromKnownError(err);
    const status = known?.status || 500;

    if (status >= 500) {
        console.error(`[error] ${req.method} ${req.originalUrl}`, err);
    }

    const body = {
        success: false,
        status,
        // Never leak internal error details from unexpected failures.
        message: known ? known.message : "Something went wrong on our side. Please try again.",
    };

    if (known?.details) body.details = known.details;
    if (!env.isProduction && !known && err?.message) body.debug = err.message;

    res.status(status).json(body);
};

export default errorMiddleware;
