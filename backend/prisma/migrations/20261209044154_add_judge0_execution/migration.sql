/*
  Warnings:

  - A unique constraint covering the columns `[judgeToken]` on the table `Submission` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Submission" ADD COLUMN     "compileOutput" TEXT,
ADD COLUMN     "judgeToken" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Submission_judgeToken_key" ON "Submission"("judgeToken");
