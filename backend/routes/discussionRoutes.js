import express from "express";
import authenticate from "../middleware/authenticate.js";
import validate from "../middleware/validate.js";
import { writeLimiter } from "../middleware/rateLimiters.js";
import { idParam } from "../validators/common.js";
import { discussionListQuery, createDiscussionSchema, createReplySchema } from "../validators/discussionValidator.js";
import {
    listDiscussions,
    getDiscussion,
    createDiscussion,
    createReply,
    deleteDiscussion,
    deleteReply,
} from "../controllers/discussionController.js";

const router = express.Router();

router.get("/", validate(discussionListQuery, "query"), listDiscussions);
router.post("/", authenticate, writeLimiter, validate(createDiscussionSchema), createDiscussion);

router.delete("/replies/:replyId", authenticate, validate(idParam("replyId"), "params"), deleteReply);

router.get("/:id", validate(idParam(), "params"), getDiscussion);
router.post("/:id/replies", authenticate, writeLimiter, validate(idParam(), "params"), validate(createReplySchema), createReply);
router.delete("/:id", authenticate, validate(idParam(), "params"), deleteDiscussion);

export default router;
