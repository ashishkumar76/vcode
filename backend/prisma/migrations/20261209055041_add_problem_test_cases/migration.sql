-- CreateTable
CREATE TABLE "ProblemTestCase" (
    "id" SERIAL NOT NULL,
    "problemId" INTEGER NOT NULL,
    "input" TEXT NOT NULL,
    "expectedOutput" TEXT NOT NULL,
    "isHidden" BOOLEAN NOT NULL DEFAULT false,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProblemTestCase_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SubmissionTestResult" (
    "id" SERIAL NOT NULL,
    "submissionId" INTEGER NOT NULL,
    "testCaseId" INTEGER NOT NULL,
    "judgeToken" TEXT,
    "status" "SubmissionStatus" NOT NULL DEFAULT 'RUNNING',
    "stdout" TEXT,
    "stderr" TEXT,
    "compileOutput" TEXT,
    "runtimeMs" INTEGER,
    "memoryKb" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SubmissionTestResult_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ProblemTestCase_problemId_isHidden_idx" ON "ProblemTestCase"("problemId", "isHidden");

-- CreateIndex
CREATE UNIQUE INDEX "ProblemTestCase_problemId_order_key" ON "ProblemTestCase"("problemId", "order");

-- CreateIndex
CREATE UNIQUE INDEX "SubmissionTestResult_judgeToken_key" ON "SubmissionTestResult"("judgeToken");

-- CreateIndex
CREATE INDEX "SubmissionTestResult_submissionId_status_idx" ON "SubmissionTestResult"("submissionId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "SubmissionTestResult_submissionId_testCaseId_key" ON "SubmissionTestResult"("submissionId", "testCaseId");

-- AddForeignKey
ALTER TABLE "ProblemTestCase" ADD CONSTRAINT "ProblemTestCase_problemId_fkey" FOREIGN KEY ("problemId") REFERENCES "Problem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SubmissionTestResult" ADD CONSTRAINT "SubmissionTestResult_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES "Submission"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SubmissionTestResult" ADD CONSTRAINT "SubmissionTestResult_testCaseId_fkey" FOREIGN KEY ("testCaseId") REFERENCES "ProblemTestCase"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
