import asyncHandler from "../middleware/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import { findUserByEmailService, createUserService, getPublicUser } from "../services/userService.js";
import { hashPassword, comparePassword, DUMMY_PASSWORD_HASH } from "../utils/password.js";
import { signAccessToken } from "../utils/jwt.js";
import { AUTH_COOKIE_NAME, getAuthCookieOptions, getClearCookieOptions } from "../utils/authCookie.js";

export const signup = asyncHandler(async (req, res) => {
    const { name, email, password } = req.body;

    if (await findUserByEmailService(email)) {
        throw ApiError.conflict("An account with this email already exists");
    }

    try {
        const user = await createUserService({ name, email, passwordHash: await hashPassword(password) });
        res.status(201).json({ success: true, message: "Account created successfully", user });
    } catch (error) {
        if (error.code === "P2002") throw ApiError.conflict("An account with this email already exists");
        throw error;
    }
});

export const login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const user = await findUserByEmailService(email);

    // Always run bcrypt so response time does not reveal whether the email exists.
    const passwordMatches = await comparePassword(password, user?.passwordHash || DUMMY_PASSWORD_HASH);

    if (!user || !passwordMatches) throw ApiError.unauthorized("Invalid email or password");

    // Checked after the password so account status is not disclosed to strangers.
    if (!user.isActive) throw ApiError.forbidden("Your account has been deactivated. Contact an administrator.");

    res.cookie(AUTH_COOKIE_NAME, signAccessToken({ userId: user.id }), getAuthCookieOptions());
    res.status(200).json({ success: true, message: "Login successful", user: getPublicUser(user) });
});

export const logout = asyncHandler(async (req, res) => {
    res.clearCookie(AUTH_COOKIE_NAME, getClearCookieOptions());
    res.status(200).json({ success: true, message: "Logout successful" });
});

export const getMe = asyncHandler(async (req, res) => {
    res.status(200).json({ success: true, user: req.user });
});
