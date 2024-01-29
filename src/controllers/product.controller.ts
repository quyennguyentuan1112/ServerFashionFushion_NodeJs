import { addColors } from 'winston'
import { NextFunction, Request, Response } from 'express'
import { ICreateProduct, ICreateVariant } from '@/schema/product.schema'
import prisma from '@/libs/prisma'
import { resultTemplate } from '@/utils/result-template'
import { VARIANT_SIZE } from '@/config/constants'
import { AppError } from '@/config/appError'

export const createProduct = async (req: Request, res: Response, next: NextFunction) => {
  const data: ICreateProduct = req.body
  try {
    const product = await prisma.product.create({
      data: {
        ...data
      }
    })

    return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS'))
  } catch (error: any) {
    next(error)
  }
}

export const createVariant = async (req: Request, res: Response, next: NextFunction) => {
  const { color_id, product_id, price_export, price_import, price_sale, remain_quantity, size }: ICreateVariant =
    req.body
  const file = req.files as Express.MulterS3.File[]
  try {
    if (size && VARIANT_SIZE.includes(size) === false) {
      throw new AppError('BAD_REQUEST', 'INVALID_VARIANT_SIZE')
    }

    const variant = await prisma.variant.create({
      data: {
        price_export: price_export ? parseInt(price_export) : null,
        price_import: price_import ? parseInt(price_import) : null,
        price_sale: price_sale ? parseInt(price_sale) : null,
        remain_quantity: remain_quantity ? parseInt(remain_quantity) : null,
        size: size,
        color_id: parseInt(color_id),
        product_id: parseInt(product_id),
        variant_image: {
          createMany: {
            data: file.map((item) => ({
              image: item.location
            }))
          }
        }
      }
    })

    return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS'))
  } catch (error: any) {
    next(error)
  }
}
