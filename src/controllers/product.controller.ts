import { NextFunction, Request, Response } from 'express'
import { PrismaClient } from '@prisma/client'
import { ICreateProduct } from '@/schema/product.schema'


const prisma = new PrismaClient()

export const createProduct = async (req: Request, res: Response, next: NextFunction) => {
  console.log("body:", req.body);
  try {
    const newProductData: ICreateProduct = req.body;
    console.log("newProductData", newProductData);
    const newProduct = await prisma.product.create({
      data: newProductData
    });
    console.log("newProduct", newProduct);
    res.status(200).send(newProduct);
  } catch (error) {
    console.log("error", error);
    res.status(500).json({ error: error });
  }
}
