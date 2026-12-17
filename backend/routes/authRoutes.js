import express from "express";
import { signup, login, logout, getMe } from "../controllers/authController.js";
import validate from "../middleware/validate.js";
import authenticate from "../middleware/authenticate.js";
import { authLimiter } from "../middleware/rateLimiters.js";
import { signupSchema, loginSchema } from "../validators/authValidator.js";

const router = express.Router();

router.post("/signup", authLimiter, validate(signupSchema), signup);
router.post("/login", authLimiter, validate(loginSchema), login);
router.post("/logout", logout);
router.get("/me", authenticate, getMe);

export default router;
