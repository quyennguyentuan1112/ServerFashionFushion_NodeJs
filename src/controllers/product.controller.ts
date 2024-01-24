import { NextFunction, Request, Response } from 'express'
import { PrismaClient } from '@prisma/client'
import { ICreateProduct } from '@/schema/product.schema'


const prisma = new PrismaClient()

export const createProduct = async (req: Request, res: Response, next: NextFunction) => {
  
}
