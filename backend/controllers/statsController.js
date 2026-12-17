import asyncHandler from "../middleware/asyncHandler.js";
import { getPlatformStatsService } from "../services/statsService.js";

export const getPlatformStats = asyncHandler(async (req, res) => {
    res.status(200).json({ success: true, stats: await getPlatformStatsService() });
});
