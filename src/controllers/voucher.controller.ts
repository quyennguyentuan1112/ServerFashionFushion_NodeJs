import { NextFunction, Request, Response } from 'express'
import { AppError } from '@/config/appError'
import { resultTemplate } from '@/utils/result-template'
import prisma from '@/libs/prisma'
import {
  ICreateVoucher,
  ICreateVoucherVariant,
  IDeleteVoucher,
  IGetVoucherDetail,
  IUpdateUserOwnVoucher,
  IUpdateVoucherInfo,
  IUpdateVoucherRange
} from '@/schema/voucher.schema'
import dayjs from 'dayjs'
import { VOUCHER_TYPE } from '@/config/constants'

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
      now.isAfter(dayjsExpiredAt) ||
      dayjsStartedAt.isAfter(dayjsExpiredAt) ||
      createInfo.min_price_apply <= createInfo.max_price ||
      (('categories_id' in createInfo && createInfo.type != VOUCHER_TYPE.CATEGORY ) || 
      ('products_id' in createInfo && createInfo.type != VOUCHER_TYPE.PRODUCT ) ||
      ('variants_id' in createInfo && createInfo.type != VOUCHER_TYPE.VARIANT ))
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
        remaining_quantity: createInfo.remaining_quantity,
        type: createInfo.type
      }
    })

    if ('categories_id' in createInfo) {
      await prisma.category_apply_voucher.createMany({
        data: createInfo.categories_id.map((category_id) => ({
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

export const userGetAllVoucher = async (req: Request, res: Response, next: NextFunction) => {
  const user = req.user
  const now = dayjs()
  try {
    const vouchers = await prisma.user_own_voucher.findMany({
      where: {
        user_id: user?.id,
        voucher: {
          started_at: {
            lte: now.toDate()
          },
          expired_at: {
            gte: now.toDate()
          },
          remaining_quantity: {
            gt: 0
          }
        }
      },
      include: {
        voucher: true
      }
    })
    res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS', vouchers))
  } catch (error: any) {
    next(error)
  }
}

export const deleteVoucher = async (req: Request, res: Response, next: NextFunction) => {
  const { voucher_id } = req.query as IDeleteVoucher
  try {
    const voucher = await prisma.voucher.findFirst({
      where: {
        id: parseInt(voucher_id)
      },
      include: {
        category_apply_voucher: true,
        product_apply_voucher: true,
        variant_apply_voucher: true
      }
    })
    if (voucher) {
      if (voucher.type == VOUCHER_TYPE.CATEGORY) {
        await prisma.category_apply_voucher.deleteMany({
          where: {
            voucher_id: parseInt(voucher_id)
          }
        })
      } else if (voucher.type == VOUCHER_TYPE.PRODUCT) {
        await prisma.product_apply_voucher.deleteMany({
          where: {
            voucher_id: parseInt(voucher_id)
          }
        })
      } else if (voucher.type == VOUCHER_TYPE.VARIANT) {
        await prisma.variant_apply_voucher.deleteMany({
          where: {
            voucher_id: parseInt(voucher_id)
          }
        })
      }
    }
    await prisma.order.updateMany({
      where: {
        voucher_id: parseInt(voucher_id)
      },
      data: {
        voucher_id: 0
      }
    })
    await prisma.user_own_voucher.deleteMany({
      where: {
        voucher_id: parseInt(voucher_id)
      }
    })
    await prisma.voucher.delete({
      where: {
        id: parseInt(voucher_id)
      }
    })
    res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS'))
  } catch (error: any) {
    next(error)
  }
}

export const updateVoucherInfo = async (req: Request, res: Response, next: NextFunction) => {
  const newInfo: IUpdateVoucherInfo = req.body
  const dayjsStartedAt = dayjs.unix(newInfo.started_at)
  const dayjsExpiredAt = dayjs.unix(newInfo.expired_at)
  try {
    const voucher = await prisma.voucher.findFirst({
      where: {
        id: newInfo.voucher_id
      }
    })
    if (!voucher) {
      throw new AppError('BAD_REQUEST', 'VOUCHER_NOT_FOUND')
    }
    const now = dayjs()
    if (
      !now.isBefore(dayjsExpiredAt) &&
      !dayjsStartedAt.isBefore(dayjsExpiredAt) &&
      newInfo.min_price_apply <= newInfo.max_price
    ) {
      throw new AppError('BAD_REQUEST', 'INVALID_PARAMS')
    }
    if (newInfo.type != voucher.type) {
      if (voucher.type == VOUCHER_TYPE.CATEGORY) {
        await prisma.category_apply_voucher.deleteMany({
          where: {
            voucher_id: voucher.id
          }
        })
      } else if (voucher.type == VOUCHER_TYPE.PRODUCT) {
        await prisma.product_apply_voucher.deleteMany({
          where: {
            voucher_id: voucher.id
          }
        })
      } else if (voucher.type == VOUCHER_TYPE.VARIANT) {
        await prisma.variant_apply_voucher.deleteMany({
          where: {
            voucher_id: voucher.id
          }
        })
      }
    }
    await prisma.voucher.update({
      where: {
        id: newInfo.voucher_id
      },
      data: {
        max_price: newInfo.max_price,
        name: newInfo.name,
        started_at: dayjsStartedAt.toDate(),
        expired_at: dayjsExpiredAt.toDate(),
        remaining_quantity: newInfo.remaining_quantity,
        min_price_apply: newInfo.min_price_apply,
        percent_discount: newInfo.percent_discount,
        type: newInfo.type
      }
    })
    res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS'))
  } catch (error: any) {
    next(error)
  }
}

export const updateVoucherRange = async (req: Request, res: Response, next: NextFunction) => {
  const newVoucherRange = req.body as IUpdateVoucherRange
  try {
    const voucher = await prisma.voucher.findFirst({
      where: {
        id: newVoucherRange.voucher_id
      }
    })

    if (!voucher) {
      throw new AppError('BAD_REQUEST', 'VOUCHER_NOT_FOUND')
    }
    if (voucher.type == VOUCHER_TYPE.CATEGORY) {
      await prisma.category_apply_voucher.deleteMany({
        where: {
          voucher_id: newVoucherRange.voucher_id
        }
      })
    } else if (voucher.type == VOUCHER_TYPE.PRODUCT) {
      await prisma.product_apply_voucher.deleteMany({
        where: {
          voucher_id: newVoucherRange.voucher_id
        }
      })
    } else if (voucher.type == VOUCHER_TYPE.VARIANT) {
      await prisma.variant_apply_voucher.deleteMany({
        where: {
          voucher_id: newVoucherRange.voucher_id
        }
      })
    }
    if ('variants_id' in newVoucherRange) {
      await prisma.variant_apply_voucher.createMany({
        data: newVoucherRange.variants_id.map((variant_id) => ({
          variant_id: variant_id,
          voucher_id: newVoucherRange.voucher_id
        }))
      })
    } else if ('products_id' in newVoucherRange) {
      await prisma.product_apply_voucher.createMany({
        data: newVoucherRange.products_id.map((products_id) => ({
          product_id: products_id,
          voucher_id: newVoucherRange.voucher_id
        }))
      })
    } else if ('categories_id' in newVoucherRange) {
      await prisma.category_apply_voucher.createMany({
        data: newVoucherRange.categories_id.map((category_id) => ({
          category_id: category_id,
          voucher_id: newVoucherRange.voucher_id
        }))
      })
    }
    res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS'))
  } catch (error: any) {
    next(error)
  }
}

export const updateUserOwnVoucher = async (req: Request, res: Response, next: NextFunction) => {
  const newInfo: IUpdateUserOwnVoucher = req.body
  try {
    const voucher = await prisma.voucher.findFirst({
      where: {
        id: newInfo.voucher_id
      }
    })
    if (!voucher) {
      throw new AppError('BAD_REQUEST', 'VOUCHER_NOT_FOUND')
    }
    await prisma.user_own_voucher.deleteMany({
      where: {
        voucher_id: newInfo.voucher_id
      }
    })
    if (newInfo.users_id) {
      await prisma.user_own_voucher.createMany({
        data: newInfo.users_id.map((user_id) => ({
          user_id: user_id,
          voucher_id: newInfo.voucher_id
        }))
      })
    } else {
      const allUser = await prisma.user.findMany()
      await prisma.user_own_voucher.createMany({
        data: allUser.map((user) => ({
          user_id: user.id,
          voucher_id: newInfo.voucher_id
        }))
      })
    }
    res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS'))
  } catch (error: any) {
    next(error)
  }
}

export const getVoucherDetail = async (req: Request, res: Response, next: NextFunction) => {
  const { voucher_id } = req.query as IGetVoucherDetail
  try {
    const voucherInfo = await prisma.voucher.findFirst({
      where: {
        id: parseInt(voucher_id)
      },
      select: {
        id: true,
        type: true,
        user_own_voucher: {
          select: {
            id: true,
            status: true,
            voucher_id: true,
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                phone_number: true
              }
            }
          }
        }
      }
    })
    if (!voucherInfo) {
      throw new AppError('BAD_REQUEST', 'VOUCHER_NOT_FOUND')
    }
    if (voucherInfo.type == VOUCHER_TYPE.CATEGORY) {
      const categoryLists = await prisma.category_apply_voucher.findMany({
        where: {
          voucher_id: voucherInfo.id
        },
        select: {
          id: true,
          voucher_id: true,
          category: {
            select: {
              id: true,
              name: true,
              child_categories: true,
              parent_category: true
            }
          }
        }
      })
      res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS', { voucherInfo, categoryLists }))
    } else if (voucherInfo.type == VOUCHER_TYPE.PRODUCT) {
      const productLists = await prisma.product_apply_voucher.findMany({
        where: {
          voucher_id: voucherInfo.id
        },
        select: {
          id: true,
          voucher_id: true,
          product: {
            select: {
              id: true,
              name: true
            }
          }
        }
      })
      res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS', { voucherInfo, productLists }))
    } else if (voucherInfo.type == VOUCHER_TYPE.VARIANT) {
      const variantLists = await prisma.variant_apply_voucher.findMany({
        where: {
          voucher_id: voucherInfo.id
        },
        select: {
          id: true,
          voucher_id: true,
          variant: {
            select: {
              id: true,
              size: true,
              color: true
            }
          }
        }
      })
      res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS', { voucherInfo, variantLists }))
    } else {
      const allLists = await prisma.product.findMany({
        select: {
          id: true,
          name: true
        }
      })
      res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS', { voucherInfo, allLists }))
    }
  } catch (error: any) {
    next(error)
  }
}
