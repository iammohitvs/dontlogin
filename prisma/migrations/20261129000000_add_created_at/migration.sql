-- AlterTable
ALTER TABLE "Uploads" ADD COLUMN "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- CreateIndex
CREATE INDEX "Uploads_code_createdAt_idx" ON "Uploads"("code", "createdAt");
