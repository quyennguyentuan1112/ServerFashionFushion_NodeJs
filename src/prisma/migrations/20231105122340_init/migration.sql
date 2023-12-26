-- CreateIndex
CREATE INDEX "Staff_email_idx" ON "Staff" USING HASH ("email");

-- CreateIndex
CREATE INDEX "User_email_idx" ON "User" USING HASH ("email");

-- RenameIndex
ALTER INDEX "Staff_phone_number_email_idx" RENAME TO "Staff_phone_number_idx";

-- RenameIndex
ALTER INDEX "User_phone_number_email_idx" RENAME TO "User_phone_number_idx";
