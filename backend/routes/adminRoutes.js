import express from "express";
import authenticate from "../middleware/authenticate.js";
import authorize from "../middleware/authorize.js";
import validate from "../middleware/validate.js";
import { idParam } from "../validators/common.js";
import { adminUserListQuery, userStatusSchema, adminProblemListQuery } from "../validators/adminValidator.js";
import { getAdminDashboard, getAdminUsers, updateAdminUserStatus, getAdminProblems, getAdminProblem } from "../controllers/adminController.js";

const router = express.Router();

// Every admin route requires an authenticated, active ADMIN.
router.use(authenticate, authorize("ADMIN"));

router.get("/dashboard", getAdminDashboard);
router.get("/users", validate(adminUserListQuery, "query"), getAdminUsers);
router.patch("/users/:id/status", validate(idParam(), "params"), validate(userStatusSchema), updateAdminUserStatus);
router.get("/problems", validate(adminProblemListQuery, "query"), getAdminProblems);
router.get("/problems/:id", validate(idParam(), "params"), getAdminProblem);

export default router;
