/*
  Warnings:

  - You are about to drop the column `parent_category_id` on the `Category` table. All the data in the column will be lost.
  - You are about to drop the column `category_id` on the `Product` table. All the data in the column will be lost.
  - You are about to drop the column `occasion` on the `Product` table. All the data in the column will be lost.
  - You are about to drop the column `expired_ad` on the `Voucher` table. All the data in the column will be lost.
  - You are about to drop the column `max_price` on the `Voucher` table. All the data in the column will be lost.
  - You are about to drop the column `min_price_apply` on the `Voucher` table. All the data in the column will be lost.
  - You are about to drop the column `sale_percent` on the `Voucher` table. All the data in the column will be lost.
  - You are about to drop the `User_own_voucher` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Variant_image` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Voucher_apply_product` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `voucher_id` to the `Order` table without a default value. This is not possible if the table is not empty.
  - Added the required column `image` to the `Variant` table without a default value. This is not possible if the table is not empty.
  - Added the required column `condition` to the `Voucher` table without a default value. This is not possible if the table is not empty.
  - Added the required column `expired_at` to the `Voucher` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Category" DROP CONSTRAINT "Category_parent_category_id_fkey";

-- DropForeignKey
ALTER TABLE "User_own_voucher" DROP CONSTRAINT "User_own_voucher_user_id_fkey";

-- DropForeignKey
ALTER TABLE "User_own_voucher" DROP CONSTRAINT "User_own_voucher_voucher_id_fkey";

-- DropForeignKey
ALTER TABLE "Variant_image" DROP CONSTRAINT "Variant_image_variant_id_fkey";

-- DropForeignKey
ALTER TABLE "Voucher_apply_product" DROP CONSTRAINT "Voucher_apply_product_product_id_fkey";

-- DropForeignKey
ALTER TABLE "Voucher_apply_product" DROP CONSTRAINT "Voucher_apply_product_voucher_id_fkey";

-- AlterTable
ALTER TABLE "Category" DROP COLUMN "parent_category_id";

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "voucher_id" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "Product" DROP COLUMN "category_id",
DROP COLUMN "occasion";

-- AlterTable
ALTER TABLE "Variant" ADD COLUMN     "image" JSONB NOT NULL;

-- AlterTable
ALTER TABLE "Voucher" DROP COLUMN "expired_ad",
DROP COLUMN "max_price",
DROP COLUMN "min_price_apply",
DROP COLUMN "sale_percent",
ADD COLUMN     "condition" JSONB NOT NULL,
ADD COLUMN     "expired_at" TIMESTAMP(3) NOT NULL;

-- DropTable
DROP TABLE "User_own_voucher";

-- DropTable
DROP TABLE "Variant_image";

-- DropTable
DROP TABLE "Voucher_apply_product";

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_voucher_id_fkey" FOREIGN KEY ("voucher_id") REFERENCES "Voucher"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
