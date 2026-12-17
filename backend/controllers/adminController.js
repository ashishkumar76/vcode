import asyncHandler from "../middleware/asyncHandler.js";
import { getAdminDashboardService } from "../services/adminDashboardService.js";
import { getAdminUsersService, updateUserStatusService } from "../services/adminUserService.js";
import { listAdminProblemsService, findProblemByIdService } from "../services/problemService.js";
import ApiError from "../utils/ApiError.js";

export const getAdminDashboard = asyncHandler(async (req, res) => {
    res.status(200).json({ success: true, dashboard: await getAdminDashboardService() });
});

export const getAdminUsers = asyncHandler(async (req, res) => {
    res.status(200).json({ success: true, ...(await getAdminUsersService(req.validatedQuery)) });
});

export const updateAdminUserStatus = asyncHandler(async (req, res) => {
    const user = await updateUserStatusService({
        actingUserId: req.user.id,
        userId: req.validatedParams.id,
        isActive: req.body.isActive,
    });
    res.status(200).json({ success: true, message: `User ${user.isActive ? "activated" : "deactivated"}.`, user });
});

export const getAdminProblems = asyncHandler(async (req, res) => {
    res.status(200).json({ success: true, ...(await listAdminProblemsService(req.validatedQuery)) });
});

export const getAdminProblem = asyncHandler(async (req, res) => {
    const problem = await findProblemByIdService(req.validatedParams.id);
    if (!problem) throw ApiError.notFound("Problem not found.");
    res.status(200).json({ success: true, problem });
});
