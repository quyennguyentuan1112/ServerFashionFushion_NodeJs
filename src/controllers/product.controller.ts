import { addColors } from 'winston'
import { NextFunction, Request, Response } from 'express'
import { ICreateProduct, ICreateVariant } from '@/schema/product.schema'
import prisma from '@/libs/prisma'
import { resultTemplate } from '@/utils/result-template'

export const createProduct = async (req: Request, res: Response, next: NextFunction) => {
  const dataCreateProduct: ICreateProduct = req.body
  try {
    // const product = await prisma.product.create({
    //   data: {
    //     ...dataCreateProduct
    //   }
    // })

    return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS'))
  } catch (error: any) {
    next(error)
  }
}

export const createVariant = async (req: Request, res: Response, next: NextFunction) => {
  const { image, size, price_import, price_export, price_sale, remain_quantity, color_id }: ICreateVariant = req.body

  try {
  } catch (error: any) {
    next(error)
  }
}
