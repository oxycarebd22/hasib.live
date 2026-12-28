ALTER TABLE "Post" ADD COLUMN "publishAt" TIMESTAMP(3),
ADD COLUMN "status" TEXT NOT NULL DEFAULT 'published';

CREATE INDEX "Post_status_publishAt_idx" ON "Post"("status", "publishAt");
