import asyncHandler from "../middleware/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import {
    listProblemsService,
    getProblemMetaService,
    getPublicProblemService,
    createProblemService,
    updateProblemService,
    deleteProblemService,
} from "../services/problemService.js";

export const getAllProblems = asyncHandler(async (req, res) => {
    const result = await listProblemsService({ ...req.validatedQuery, userId: req.user?.id });
    res.status(200).json({ success: true, ...result });
});

export const getProblemMeta = asyncHandler(async (req, res) => {
    res.status(200).json({ success: true, meta: await getProblemMetaService() });
});

export const getProblemBySlug = asyncHandler(async (req, res) => {
    const slug = String(req.params.slug || "").trim().toLowerCase();
    if (!slug || slug.length > 150) throw ApiError.badRequest("Problem slug is required");

    const problem = await getPublicProblemService(slug, req.user?.id);
    if (!problem) throw ApiError.notFound("Problem not found");

    res.status(200).json({ success: true, problem });
});

export const addProblem = asyncHandler(async (req, res) => {
    const problem = await createProblemService(req.body);
    res.status(201).json({ success: true, message: "Problem created", problem });
});

export const updateProblem = asyncHandler(async (req, res) => {
    const problem = await updateProblemService(req.validatedParams.id, req.body);
    res.status(200).json({ success: true, message: "Problem updated", problem });
});

export const deleteProblem = asyncHandler(async (req, res) => {
    await deleteProblemService(req.validatedParams.id);
    res.status(200).json({ success: true, message: "Problem deleted" });
});
