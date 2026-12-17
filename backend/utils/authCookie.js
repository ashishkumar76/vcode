import env from "../config/env.js";

export const AUTH_COOKIE_NAME = "vcode_access_token";

export const getAuthCookieOptions = () => ({
    httpOnly: true,
    secure: env.cookie.secure,
    sameSite: env.cookie.sameSite,
    domain: env.cookie.domain,
    maxAge: env.cookie.maxAgeMs,
    path: "/",
});

// clearCookie must use the same attributes (minus maxAge) to match the cookie.
export const getClearCookieOptions = () => {
    const { maxAge, ...rest } = getAuthCookieOptions();
    return rest;
};
