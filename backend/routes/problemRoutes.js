import express from "express";
import {
    getAllProblems,
    getProblemMeta,
    getProblemBySlug,
    addProblem,
    updateProblem,
    deleteProblem,
} from "../controllers/problemController.js";
import {
    getProblemTestCases,
    createProblemTestCase,
    updateProblemTestCase,
    deleteProblemTestCase,
} from "../controllers/problemTestCaseController.js";
import validate from "../middleware/validate.js";
import authenticate, { optionalAuthenticate } from "../middleware/authenticate.js";
import authorize from "../middleware/authorize.js";
import { problemSchema, problemListQuery } from "../validators/problemValidator.js";
import { createTestCaseSchema, updateTestCaseSchema } from "../validators/testCaseValidator.js";
import { idParam } from "../validators/common.js";
import { z } from "zod";

const router = express.Router();
const adminOnly = [authenticate, authorize("ADMIN")];
const testCaseParams = z.object({
    problemId: z.coerce.number().int().positive("Invalid problem ID"),
    testCaseId: z.coerce.number().int().positive("Invalid test case ID"),
});

// Public (session optional: adds the caller's solved/attempted status)
router.get("/", optionalAuthenticate, validate(problemListQuery, "query"), getAllProblems);
router.get("/meta", getProblemMeta);

// Admin: test cases (hidden cases are only ever returned here)
router.get("/:problemId/test-cases", ...adminOnly, validate(idParam("problemId"), "params"), getProblemTestCases);
router.post("/:problemId/test-cases", ...adminOnly, validate(idParam("problemId"), "params"), validate(createTestCaseSchema), createProblemTestCase);
router.put("/:problemId/test-cases/:testCaseId", ...adminOnly, validate(testCaseParams, "params"), validate(updateTestCaseSchema), updateProblemTestCase);
router.delete("/:problemId/test-cases/:testCaseId", ...adminOnly, validate(testCaseParams, "params"), deleteProblemTestCase);

router.get("/:slug", optionalAuthenticate, getProblemBySlug);

// Admin: problems
router.post("/", ...adminOnly, validate(problemSchema), addProblem);
router.put("/:id", ...adminOnly, validate(idParam(), "params"), validate(problemSchema), updateProblem);
router.delete("/:id", ...adminOnly, validate(idParam(), "params"), deleteProblem);

export default router;
