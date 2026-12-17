import express from "express";
import authenticate from "../middleware/authenticate.js";
import { getMyProfile } from "../controllers/profileController.js";

const router = express.Router();

router.get("/me", authenticate, getMyProfile);

export default router;
