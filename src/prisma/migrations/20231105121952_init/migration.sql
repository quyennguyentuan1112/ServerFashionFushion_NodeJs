-- CreateIndex
CREATE INDEX "Order_recipient_information_id_staff_id_created_at_idx" ON "Order"("recipient_information_id" ASC, "staff_id" ASC, "created_at" DESC);

-- CreateIndex
CREATE INDEX "Staff_phone_number_email_idx" ON "Staff" USING HASH ("phone_number");

-- CreateIndex
CREATE INDEX "User_phone_number_email_idx" ON "User" USING HASH ("phone_number");
