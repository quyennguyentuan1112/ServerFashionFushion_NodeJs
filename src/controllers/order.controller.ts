import { NextFunction, Request, Response } from 'express'
import { AppError } from '@/config/appError'
import { resultTemplate } from '@/utils/result-template'
import prisma from '@/libs/prisma'
import dayjs from 'dayjs'
import { ICreateOrder } from '@/schema/order.schema'
import { ORDER_STATE } from '@/config/constants'

export const preOrderInfo = async (req: Request, res: Response, next: NextFunction) => {
  const user = req.user
  const now = dayjs()
  try {
    const recipient = await prisma.recipient_information.findMany({
      where: {
        user_id: user?.id
      }
    })
    const shippingMethod = await prisma.shipping_method.findMany()
    const paymentMethod = await prisma.payment_method.findMany()
    let preOrderInformation = {
      recipient,
      shippingMethod,
      paymentMethod
    }
    return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS', preOrderInformation))
  } catch (error: any) {
    next(error)
  }
}

export const getVoucherPreOrder = async (req: Request, res: Response, next: NextFunction) => {
  const user = req.user
  const now = dayjs()
  try {
    const voucher = await prisma.voucher.findMany({
      where: {
        user_own_voucher: {
          some: {
            user_id: user?.id
          }
        },
        started_at: {
          lte: now.toDate()
        },
        expired_at: {
          gte: now.toDate()
        }
      },
      include: {
        category_apply_voucher: true,
        product_apply_voucher: true,
        variant_apply_voucher: true
      }
    })
    return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS', voucher))
  } catch (error: any) {
    next(error)
  }
}

export const createOrder = async (req: Request, res: Response, next: NextFunction) => {
  const orderInfomation = req.body as ICreateOrder
  const user = req.user
  const now = dayjs()
  try {
    const checkRecipient = await prisma.recipient_information.findFirst({
      where: {
        user_id: user?.id,
        id: orderInfomation.recipient_information_id
      }
    })
    if (!checkRecipient) {
      throw new AppError('BAD_REQUEST', 'RECIPIENT_NOT_FOUND')
    }
    const checkVoucher = await prisma.voucher.findFirst({
      where: {
        started_at: {
          lte: now.toDate()
        },
        expired_at: {
          gte: now.toDate()
        },
        user_own_voucher: {
          some: {
            user_id: user?.id
          }
        }
      }
    })
    // Kiểm tra xem voucher đó có hợp lệ không? Trường hợp ngoại lệ khi mà voucher_id = 0 (Voucher không chiết khấu)
    if (!checkVoucher && orderInfomation.voucher_id != 0) {
      throw new AppError('BAD_REQUEST', 'INVALID_VOUCHER')
    }
    const newOrder = await prisma.order.create({
      data: {
        state: ORDER_STATE.WAITING,
        description: orderInfomation.description || null,
        webhook_data: orderInfomation.webhook_data || null,
        amount: orderInfomation.amount,
        voucher_id: orderInfomation.voucher_id,
        recipient_information_id: orderInfomation.recipient_information_id,
        shipping_method_id: orderInfomation.shipping_method_id,
        payment_method_id: orderInfomation.payment_method_id
      }
    })

    await prisma.order_detail.createMany({
      data: orderInfomation.variant_order.map((item) => ({
        quantity: item.quantity,
        order_id: newOrder.id,
        price: item.price,
        variant_id: item.variant_id
      }))
    })

    return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS'))
  } catch (error: any) {
    next(error)
  }
}

export const getOrderOfUser = async (req: Request, res: Response, next: NextFunction) => {
    const user = req.user
    try {
      const confirmAndWaiting  = await prisma.order.findMany({
        where: {
            recipient_information: {
                user_id: user?.id
            },
            state: {
                in: ['WATTING', 'CONFIRM']
            }
        },
        include: {
            recipient_information: true,
            shipping_method: true,
            order_detail: {
                select: {
                    quantity: true,
                    price: true,
                    variant: {
                        select: {
                            size: true,
                            product: {
                                select: {
                                    name: true,
                                }
                            }
                        }
                    }
                }
            },
            payment_method: true
        }
      })
    } catch (error: any) {
        next(error)
    }
}

