import { NextFunction, Request, Response } from 'express'
import { ICreateProduct, ICreateVariant } from '@/schema/product.schema'

export const createProduct = async (req: Request, res: Response, next: NextFunction) => {
  const { name, manufacturer, pattern, material }: ICreateProduct = req.body

  try {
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
