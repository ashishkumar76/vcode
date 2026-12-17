import asyncHandler from "../middleware/asyncHandler.js";
import {
    listDiscussionsService,
    getDiscussionService,
    createDiscussionService,
    createReplyService,
    deleteDiscussionService,
    deleteReplyService,
} from "../services/discussionService.js";

export const listDiscussions = asyncHandler(async (req, res) => {
    res.status(200).json({ success: true, ...(await listDiscussionsService(req.validatedQuery)) });
});

export const getDiscussion = asyncHandler(async (req, res) => {
    res.status(200).json({ success: true, discussion: await getDiscussionService(req.validatedParams.id) });
});

export const createDiscussion = asyncHandler(async (req, res) => {
    const discussion = await createDiscussionService({ authorId: req.user.id, ...req.body });
    res.status(201).json({ success: true, message: "Discussion posted", discussion });
});

export const createReply = asyncHandler(async (req, res) => {
    const reply = await createReplyService({ discussionId: req.validatedParams.id, authorId: req.user.id, content: req.body.content });
    res.status(201).json({ success: true, message: "Reply posted", reply });
});

export const deleteDiscussion = asyncHandler(async (req, res) => {
    await deleteDiscussionService({ id: req.validatedParams.id, user: req.user });
    res.status(200).json({ success: true, message: "Discussion deleted" });
});

export const deleteReply = asyncHandler(async (req, res) => {
    await deleteReplyService({ replyId: req.validatedParams.replyId, user: req.user });
    res.status(200).json({ success: true, message: "Reply deleted" });
});
