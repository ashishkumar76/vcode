import asyncHandler from "./asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import { AUTH_COOKIE_NAME, getClearCookieOptions } from "../utils/authCookie.js";
import { verifyAccessToken } from "../utils/jwt.js";
import { findUserByIdService, getPublicUser } from "../services/userService.js";

const resolveUser = async (token) => {
    let payload;
    try {
        payload = verifyAccessToken(token);
    } catch {
        throw ApiError.unauthorized("Your session has expired. Please log in again.");
    }

    if (!payload || typeof payload !== "object" || !Number.isInteger(payload.userId)) {
        throw ApiError.unauthorized("Invalid authentication token");
    }

    const user = await findUserByIdService(payload.userId);

    if (!user) throw ApiError.unauthorized("User account no longer exists");
    if (!user.isActive) throw ApiError.forbidden("Your account has been deactivated.");

    return getPublicUser(user);
};

// Requires a valid session cookie belonging to an active account.
const authenticate = asyncHandler(async (req, res, next) => {
    const token = req.cookies?.[AUTH_COOKIE_NAME];
    if (!token) throw ApiError.unauthorized();

    try {
        req.user = await resolveUser(token);
    } catch (error) {
        // Remove a cookie that can never succeed again.
        if (error.status === 401 || error.status === 403) {
            res.clearCookie(AUTH_COOKIE_NAME, getClearCookieOptions());
        }
        throw error;
    }

    next();
});

// Attaches req.user when a valid session exists, otherwise continues anonymously.
export const optionalAuthenticate = asyncHandler(async (req, res, next) => {
    const token = req.cookies?.[AUTH_COOKIE_NAME];
    if (token) {
        try {
            req.user = await resolveUser(token);
        } catch {
            req.user = undefined;
        }
    }
    next();
});

export default authenticate;
