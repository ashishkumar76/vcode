import express from "express";
import authenticate from "../middleware/authenticate.js";
import validate from "../middleware/validate.js";
import { executionLimiter } from "../middleware/rateLimiters.js";
import { submissionSchema, runSubmissionSchema, runBatchSchema, submissionListQuery } from "../validators/submissionValidator.js";
import { idParam } from "../validators/common.js";
import {
    runCode,
    runBatch,
    getExecutionStatus,
    submitCode,
    getJudgeStatus,
    getMySubmissions,
    getMySubmissionById,
} from "../controllers/submissionController.js";

const router = express.Router();

router.use(authenticate);

router.post("/run", executionLimiter, validate(runSubmissionSchema), runCode);
router.post("/run-batch", executionLimiter, validate(runBatchSchema), runBatch);
router.post("/submit", executionLimiter, validate(submissionSchema), submitCode);

router.get("/", validate(submissionListQuery, "query"), getMySubmissions);
router.get("/:id/status", validate(idParam(), "params"), getExecutionStatus);
router.get("/:id/judge-status", validate(idParam(), "params"), getJudgeStatus);
router.get("/:id", validate(idParam(), "params"), getMySubmissionById);

export default router;
