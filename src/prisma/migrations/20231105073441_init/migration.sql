-- DropForeignKey
ALTER TABLE "Product" DROP CONSTRAINT "Product_category_id_fkey";

-- CreateTable
CREATE TABLE "Variant_image" (
    "id" SERIAL NOT NULL,
    "variant_id" INTEGER NOT NULL,
    "image" TEXT NOT NULL,

    CONSTRAINT "Variant_image_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Product_has_category" (
    "id" SERIAL NOT NULL,
    "category_id" INTEGER NOT NULL,
    "product_id" INTEGER NOT NULL,

    CONSTRAINT "Product_has_category_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Variant_image" ADD CONSTRAINT "Variant_image_variant_id_fkey" FOREIGN KEY ("variant_id") REFERENCES "Variant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Product_has_category" ADD CONSTRAINT "Product_has_category_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Product_has_category" ADD CONSTRAINT "Product_has_category_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
