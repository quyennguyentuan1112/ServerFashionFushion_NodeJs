import { NextFunction, Request, Response } from 'express'
import { AppError } from '@/config/appError'
import { resultTemplate } from '@/utils/result-template'
import prisma from '@/libs/prisma'
import { ICreateVoucher, ICreateVoucherVariant } from '@/schema/voucher.schema'
import dayjs from 'dayjs'

export const getAllVoucher = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const vouchers = await prisma.voucher.findMany()
    res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS', vouchers))
  } catch (error: any) {
    next(error)
  }
}

export const createVoucher = async (req: Request, res: Response, next: NextFunction) => {
  const createInfo: ICreateVoucher = req.body
  const dayjsStartedAt = dayjs.unix(createInfo.started_at)
  const dayjsExpiredAt = dayjs.unix(createInfo.expired_at)

  try {
    const now = dayjs()
    if (
      !now.isBefore(dayjsExpiredAt) &&
      !dayjsStartedAt.isBefore(dayjsExpiredAt) &&
      createInfo.min_price_apply <= createInfo.max_price
    ) {
      throw new AppError('BAD_REQUEST', 'INVALID_PARAMS')
    }
    const newVoucher = await prisma.voucher.create({
      data: {
        name: createInfo.name,
        expired_at: dayjsExpiredAt.toDate(),
        max_price: createInfo.max_price,
        min_price_apply: createInfo.min_price_apply,
        started_at: dayjsStartedAt.toDate(),
        percent_discount: createInfo.percent_discount,
        quantity: createInfo.quantity
      }
    })

    if ('categorys_id' in createInfo) {
      await prisma.category_apply_voucher.createMany({
        data: createInfo.categorys_id.map((category_id) => ({
          category_id: category_id,
          voucher_id: newVoucher.id
        }))
      })
    } else if ('products_id' in createInfo) {
      await prisma.product_apply_voucher.createMany({
        data: createInfo.products_id.map((product_id) => ({
          product_id: product_id,
          voucher_id: newVoucher.id
        }))
      })
    } else if ('variants_id' in createInfo) {
      await prisma.variant_apply_voucher.createMany({
        data: createInfo.variants_id.map((variant_id) => ({
          variant_id: variant_id,
          voucher_id: newVoucher.id
        }))
      })
    }
    if (createInfo.users_id) {
      await prisma.user_own_voucher.createMany({
        data: createInfo.users_id.map((user_id) => ({
          user_id: user_id,
          voucher_id: newVoucher.id
        }))
      })
    } else {
      const allUser = await prisma.user.findMany()
      await prisma.user_own_voucher.createMany({
        data: allUser.map((user) => ({
          user_id: user.id,
          voucher_id: newVoucher.id
        }))
      })
    }
    res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS', newVoucher))
  } catch (error: any) {
    next(error)
  }
}
