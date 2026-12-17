import asyncHandler from "../middleware/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import { getMyProfileService } from "../services/profileService.js";

// The user ID always comes from the session, never from the request.
export const getMyProfile = asyncHandler(async (req, res) => {
    const profile = await getMyProfileService(req.user.id);
    if (!profile) throw ApiError.notFound("User profile not found.");
    res.status(200).json({ success: true, profile });
});
