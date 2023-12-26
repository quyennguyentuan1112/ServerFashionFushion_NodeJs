/*
  Warnings:

  - You are about to drop the `_VoucherProduct` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "_VoucherProduct" DROP CONSTRAINT "_VoucherProduct_A_fkey";

-- DropForeignKey
ALTER TABLE "_VoucherProduct" DROP CONSTRAINT "_VoucherProduct_B_fkey";

-- DropTable
DROP TABLE "_VoucherProduct";

-- CreateTable
CREATE TABLE "Voucher_apply_product" (
    "id" SERIAL NOT NULL,
    "voucher_id" INTEGER NOT NULL,
    "product_id" INTEGER NOT NULL,

    CONSTRAINT "Voucher_apply_product_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Voucher_apply_product" ADD CONSTRAINT "Voucher_apply_product_voucher_id_fkey" FOREIGN KEY ("voucher_id") REFERENCES "Voucher"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Voucher_apply_product" ADD CONSTRAINT "Voucher_apply_product_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
