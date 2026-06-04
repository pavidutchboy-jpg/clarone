-- AlterTable
ALTER TABLE "User" ADD COLUMN "emailVerificationToken" TEXT,
ADD COLUMN "emailVerifyExpiry" TIMESTAMP(3);

-- CreateIndex
CREATE UNIQUE INDEX "User_emailVerificationToken_key" ON "User"("emailVerificationToken");
