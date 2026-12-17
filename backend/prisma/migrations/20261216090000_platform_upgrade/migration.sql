-- VCode platform upgrade (non-destructive).
-- * Adds Submission.kind (RUN | SUBMIT) and back-fills existing rows.
-- * Adds per-problem execution limits with safe defaults.
-- * Adds discussion tables.
-- * Adds indexes. No existing column, table or row is dropped.

-- CreateEnum
CREATE TYPE "SubmissionKind" AS ENUM ('RUN', 'SUBMIT');

-- AlterTable: Submission.kind
ALTER TABLE "Submission" ADD COLUMN "kind" "SubmissionKind" NOT NULL DEFAULT 'SUBMIT';

-- Back-fill: before this migration, "Run Code" executions were stored as
-- ordinary submissions. A judged submission always has SubmissionTestResult
-- rows; anything without them was a custom run (or a legacy "saved only"
-- record that was never judged). Mark those as RUN so they no longer count
-- toward solved problems, acceptance rates or submission history.
UPDATE "Submission" s
SET "kind" = 'RUN'
WHERE NOT EXISTS (
    SELECT 1 FROM "SubmissionTestResult" r WHERE r."submissionId" = s."id"
);

-- AlterTable: Problem execution limits
ALTER TABLE "Problem" ADD COLUMN "timeLimitMs" INTEGER NOT NULL DEFAULT 2000,
ADD COLUMN "memoryLimitKb" INTEGER NOT NULL DEFAULT 128000;

-- CreateTable
CREATE TABLE "Discussion" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "authorId" INTEGER NOT NULL,
    "problemId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Discussion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DiscussionReply" (
    "id" SERIAL NOT NULL,
    "discussionId" INTEGER NOT NULL,
    "authorId" INTEGER NOT NULL,
    "content" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DiscussionReply_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Problem_difficulty_idx" ON "Problem"("difficulty");

-- CreateIndex
CREATE INDEX "Problem_topic_idx" ON "Problem"("topic");

-- CreateIndex
CREATE INDEX "Submission_userId_kind_createdAt_idx" ON "Submission"("userId", "kind", "createdAt");

-- CreateIndex
CREATE INDEX "Submission_userId_problemId_kind_status_idx" ON "Submission"("userId", "problemId", "kind", "status");

-- CreateIndex
CREATE INDEX "Discussion_createdAt_idx" ON "Discussion"("createdAt");

-- CreateIndex
CREATE INDEX "Discussion_problemId_createdAt_idx" ON "Discussion"("problemId", "createdAt");

-- CreateIndex
CREATE INDEX "Discussion_authorId_idx" ON "Discussion"("authorId");

-- CreateIndex
CREATE INDEX "DiscussionReply_discussionId_createdAt_idx" ON "DiscussionReply"("discussionId", "createdAt");

-- CreateIndex
CREATE INDEX "DiscussionReply_authorId_idx" ON "DiscussionReply"("authorId");

-- AddForeignKey
ALTER TABLE "Discussion" ADD CONSTRAINT "Discussion_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Discussion" ADD CONSTRAINT "Discussion_problemId_fkey" FOREIGN KEY ("problemId") REFERENCES "Problem"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DiscussionReply" ADD CONSTRAINT "DiscussionReply_discussionId_fkey" FOREIGN KEY ("discussionId") REFERENCES "Discussion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DiscussionReply" ADD CONSTRAINT "DiscussionReply_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
