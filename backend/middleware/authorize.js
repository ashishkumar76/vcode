import ApiError from "../utils/ApiError.js";

const authorize = (...allowedRoles) => (req, res, next) => {
    if (!req.user) return next(ApiError.unauthorized());
    if (!allowedRoles.includes(req.user.role)) return next(ApiError.forbidden());
    next();
};

export default authorize;
