-- CreateTable
CREATE TABLE "SeoAudit" (
    "id" SERIAL NOT NULL,
    "path" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "score" INTEGER NOT NULL DEFAULT 0,
    "grade" TEXT NOT NULL DEFAULT 'F',
    "technical" INTEGER NOT NULL DEFAULT 0,
    "content" INTEGER NOT NULL DEFAULT 0,
    "structured" INTEGER NOT NULL DEFAULT 0,
    "eeat" INTEGER NOT NULL DEFAULT 0,
    "linking" INTEGER NOT NULL DEFAULT 0,
    "authority" INTEGER NOT NULL DEFAULT 0,
    "targetKeyword" TEXT,
    "wordCount" INTEGER NOT NULL DEFAULT 0,
    "checks" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SeoAudit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Backlink" (
    "id" SERIAL NOT NULL,
    "sourceUrl" TEXT NOT NULL,
    "sourceDomain" TEXT NOT NULL,
    "targetPath" TEXT NOT NULL DEFAULT '/',
    "anchorText" TEXT,
    "type" TEXT NOT NULL DEFAULT 'backlink',
    "authority" INTEGER,
    "isDofollow" BOOLEAN NOT NULL DEFAULT true,
    "status" TEXT NOT NULL DEFAULT 'live',
    "notes" TEXT,
    "discoveredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Backlink_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "KeywordTarget" (
    "id" SERIAL NOT NULL,
    "path" TEXT NOT NULL,
    "keyword" TEXT NOT NULL,
    "secondary" TEXT,
    "volume" INTEGER,
    "position" INTEGER,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "KeywordTarget_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SeoAudit_path_createdAt_idx" ON "SeoAudit"("path", "createdAt");

-- CreateIndex
CREATE INDEX "Backlink_targetPath_idx" ON "Backlink"("targetPath");

-- CreateIndex
CREATE UNIQUE INDEX "KeywordTarget_path_key" ON "KeywordTarget"("path");
