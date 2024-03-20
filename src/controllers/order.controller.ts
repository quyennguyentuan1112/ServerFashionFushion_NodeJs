import { NextFunction, Request, Response } from 'express'
import { AppError } from '@/config/appError'
import { resultTemplate } from '@/utils/result-template'
import prisma from '@/libs/prisma'
import dayjs from 'dayjs'
import { ICreateOrder, IGetOrderDetail, IGetOrderOfUserFromAdmin, IUpdateOrderState } from '@/schema/order.schema'
import { ORDER_STATE } from '@/config/constants'
import { or } from 'ajv/dist/compile/codegen'
import { getAllOrderService, getOrderWithStateService } from '@/services/order.service'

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
        },
        remaining_quantity: {
          gt: 0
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

    orderInfomation.variant_order.map(async (item) => {
      const checkVariant = await prisma.variant.findFirst({
        where: {
          remain_quantity: {
            gte: item.quantity
          },
          id: item.variant_id
        }
      })
      if (!checkVariant) {
        throw new AppError('BAD_REQUEST', 'VARIANT_NOT_ENOUGH')
      }
    })

    if (orderInfomation.voucher_id != 0) {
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
          },
          id: orderInfomation.voucher_id,
          remaining_quantity: {
            gt: 0
          }
        }
      })
      // Kiểm tra xem voucher đó có hợp lệ không? Trường hợp ngoại lệ khi mà voucher_id = 0 (Voucher không chiết khấu)
      if (!checkVoucher) {
        throw new AppError('BAD_REQUEST', 'INVALID_VOUCHER')
      }

      // update quantity voucher (-1)
      await prisma.voucher.update({
        where: {
          id: orderInfomation.voucher_id
        },
        data: {
          remaining_quantity: {
            decrement: 1
          },
          used_quantity: {
             increment: 1
          }
        }
      })
    }

    // create Order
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

    //create orderDetail and update variant quantity
    orderInfomation.variant_order.map(async (item) => {
      await prisma.order_detail.create({
        data: {
          quantity: item.quantity,
          order_id: newOrder.id,
          price: item.price,
          variant_id: item.variant_id
        }
      })
      await prisma.variant.update({
        where: {
          id: item.variant_id
        },
        data: {
          remain_quantity: {
            decrement: item.quantity
          }
        }
      })
    })

    return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS'))
  } catch (error: any) {
    next(error)
  }
}

export const getOrderOfUser = async (req: Request, res: Response, next: NextFunction) => {
  const user = req.user
  try {
    if (!user) {
      throw new AppError('BAD_REQUEST', 'ACCOUNT_NOT_FOUND')
    }
    const waiting = await getOrderWithStateService(ORDER_STATE.WAITING, user?.id)
    const confirm = await getOrderWithStateService(ORDER_STATE.CONFIRM, user?.id)
    const shipping = await getOrderWithStateService(ORDER_STATE.SHIPPING, user?.id)
    const done = await getOrderWithStateService(ORDER_STATE.DONE, user?.id)
    const cancel = await getOrderWithStateService(ORDER_STATE.CANCEL, user?.id)
    return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS', { waiting, confirm, shipping, done, cancel }))
  } catch (error: any) {
    next(error)
  }
}

export const getOrderDetail = async (req: Request, res: Response, next: NextFunction) => {
  const { order_id } = req.query as IGetOrderDetail
  try {
    const result = await prisma.order_detail.findMany({
      where: {
        order_id: parseInt(order_id)
      },
      select: {
        id: true,
        quantity: true,
        price: true,
        order: true,
        variant: {
          select: {
            product: {
              select: {
                id: true,
                name: true
              }
            },
            color: {
              select: {
                name: true,
                id: true
              }
            },
            size: true
          }
        }
      }
    })
    if (!result) {
      return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS'))
    }
    let resultFinal = await Promise.all(
      result.map(async (item) => {
        const image = await prisma.product_image.findFirst({
          where: {
            product_id: item.variant.product.id,
            color_id: item.variant.color.id
          },
          take: 1,
          select: {
            image: true
          }
        })
        return { ...item, image: image }
      })
    )
    return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS', resultFinal))
  } catch (error: any) {
    next(error)
  }
}

export const updateOrderStateAdmin = async (req: Request, res: Response, next: NextFunction) => {
  const { order_id, new_state } = req.query as IUpdateOrderState
  try {
    const checkOrder = await prisma.order.findFirst({
      where: {
        id: parseInt(order_id)
      }
    })
    if (!checkOrder) {
      throw new AppError('BAD_REQUEST', 'ORDER_NOT_FOUND')
    }
    if (checkOrder.state === ORDER_STATE.CANCEL) {
      throw new AppError('BAD_REQUEST', 'ORDER_WAS_CANCELLED')
    }
    if (checkOrder.state === ORDER_STATE.DONE) {
      throw new AppError('BAD_REQUEST', 'ORDER_IS_COMPLETED')
    }
    if (
      checkOrder.state === ORDER_STATE.WAITING &&
      (new_state === ORDER_STATE.CONFIRM || new_state === ORDER_STATE.CANCEL)
    ) {
      await prisma.order.update({
        where: {
          id: checkOrder.id
        },
        data: {
          state: new_state
        }
      })
    } else if (checkOrder.state === ORDER_STATE.CONFIRM && new_state === ORDER_STATE.SHIPPING) {
      await prisma.order.update({
        where: {
          id: checkOrder.id
        },
        data: {
          state: new_state
        }
      })
    } else if (checkOrder.state === ORDER_STATE.SHIPPING && new_state === ORDER_STATE.DONE) {
      await prisma.order.update({
        where: {
          id: checkOrder.id
        },
        data: {
          state: new_state
        }
      })
    } else {
      throw new AppError('BAD_REQUEST', 'INVALID_PARAMS')
    }
    return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS'))
  } catch (error: any) {
    next(error)
  }
}

export const updateOrderStateUser = async (req: Request, res: Response, next: NextFunction) => {
  const { order_id, new_state } = req.query as IUpdateOrderState
  const user = req.user
  try {
    const checkOrder = await prisma.order.findFirst({
      where: {
        id: parseInt(order_id),
        recipient_information: {
          user_id: user?.id
        }
      }
    })
    if (!checkOrder) {
      throw new AppError('BAD_REQUEST', 'ORDER_NOT_FOUND')
    }
    if (checkOrder.state === ORDER_STATE.CANCEL) {
      throw new AppError('BAD_REQUEST', 'ORDER_WAS_CANCELLED')
    }
    if (checkOrder.state === ORDER_STATE.DONE) {
      throw new AppError('BAD_REQUEST', 'ORDER_IS_COMPLETED')
    }
    if (checkOrder.state === ORDER_STATE.WAITING && new_state === ORDER_STATE.CANCEL) {
      await prisma.order.update({
        where: {
          id: checkOrder.id
        },
        data: {
          state: new_state
        }
      })
    } else if (checkOrder.state === ORDER_STATE.SHIPPING && new_state === ORDER_STATE.DONE) {
      await prisma.order.update({
        where: {
          id: checkOrder.id
        },
        data: {
          state: new_state
        }
      })
    } else {
      throw new AppError('BAD_REQUEST', 'INVALID_PARAMS')
    }
    return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS'))
  } catch (error: any) {
    next(error)
  }
}

export const getAllOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const waiting = await getAllOrderService(ORDER_STATE.WAITING)
    const confirm = await getAllOrderService(ORDER_STATE.CONFIRM)
    const shipping = await getAllOrderService(ORDER_STATE.SHIPPING)
    const done = await getAllOrderService(ORDER_STATE.DONE)
    const cancel = await getAllOrderService(ORDER_STATE.CANCEL)
    return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS', { waiting, confirm, shipping, done, cancel }))
  } catch (error: any) {
    next(error)
  }
}

export const getOrderOfUserFromAdmin = async (req: Request, res: Response, next: NextFunction) => {
  const { user_id } = req.query as IGetOrderOfUserFromAdmin
  try {
    const user = await prisma.user.findFirst({
      where: {
        id: parseInt(user_id)
      }
    })
    if (!user) {
      throw new AppError('BAD_REQUEST', 'ACCOUNT_NOT_FOUND')
    }
    const waiting = await getOrderWithStateService(ORDER_STATE.WAITING, user.id)
    const confirm = await getOrderWithStateService(ORDER_STATE.CONFIRM, user.id)
    const shipping = await getOrderWithStateService(ORDER_STATE.SHIPPING, user.id)
    const done = await getOrderWithStateService(ORDER_STATE.DONE, user.id)
    const cancel = await getOrderWithStateService(ORDER_STATE.CANCEL, user.id)
    return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS', { waiting, confirm, shipping, done, cancel }))
  } catch (error: any) {
    next(error)
  }
}
