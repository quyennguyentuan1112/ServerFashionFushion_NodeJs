import { NextFunction, Request, Response } from 'express'
import { AppError } from '@/config/appError'
import { resultTemplate } from '@/utils/result-template'
import prisma from '@/libs/prisma'
import dayjs from 'dayjs'
import {
  ICreateOrder,
  IGetOrderDetail,
  IGetOrderOfUserFromAdmin,
  IGetOrderOfUserWithState,
  IOrderDetailOfUserNotYetReview,
  IUpdateOrderState
} from '@/schema/order.schema'
import { ORDER_STATE } from '@/config/constants'
import {
  getAllOrderService,
  getOrderWithStateService,
  createOrderService,
  cancelOrderService
} from '@/services/order.service'
import { session } from '@/neo4j/configDbNeo4j'
import { payos } from '@/libs/payos'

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

    await Promise.all(
      orderInfomation.variant_order.map(async (item) => {
        let checkVariant = await prisma.variant.findFirst({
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
    )
    if (orderInfomation.voucher_id) {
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
              user_id: user?.id,
              status: false
            }
          },
          id: orderInfomation.voucher_id,
          remaining_quantity: {
            gt: 0
          }
        }
      })
      // Kiểm tra xem voucher đó có hợp lệ không?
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
        amount: orderInfomation.amount,
        voucher_id: orderInfomation.voucher_id || null,
        recipient_information_id: orderInfomation.recipient_information_id,
        shipping_method_id: orderInfomation.shipping_method_id,
        payment_method_id: orderInfomation.payment_method_id
      }
    })
    //create orderDetail and update variant quantity
    await Promise.all(
      orderInfomation.variant_order.map(async (item) => {
        await prisma.order_detail.create({
          data: {
            quantity: item.quantity,
            order_id: newOrder.id,
            price: item.price,
            variant_id: item.variant_id
          }
        })

        const variant = await prisma.variant.update({
          where: {
            id: item.variant_id
          },
          data: {
            remain_quantity: {
              decrement: item.quantity
            }
          }
        })

        await session.run(
          'MATCH (v:Variant {id: $variant_id}) SET v.quantity = $quantity WITH v MATCH (u:User {id: $user_id}) MERGE (u) -[:BOUGHT {created_at: $created_at}]-> (v)',
          {
            variant_id: variant.id,
            quantity: variant.remain_quantity,
            user_id: user?.id,
            created_at: dayjs().unix()
          }
        )
        await session.run('MATCH (u:User {id: $user_id})-[r:IN_CART]->(v:Variant {id: $variant_id}) DELETE r', {
          user_id: user?.id,
          variant_id: item.variant_id
        })
      })
    )
    createOrderService(orderInfomation.variant_order)
    const paymentLink = await payos.createPaymentLink({
      cancelUrl: 'https://ddf0-2402-800-6311-f3eb-99b7-e2bc-df6-30c3.ngrok-free.app/checkout',
      returnUrl: 'https://ddf0-2402-800-6311-f3eb-99b7-e2bc-df6-30c3.ngrok-free.app/checkout',
      orderCode: newOrder.id,
      amount: newOrder.amount,
      description: `Thanh toán đơn hàng ${newOrder.id}`
    })

    const orderUpdate = await prisma.order.update({
      where: {
        id: newOrder.id
      },
      data: {
        payment_link: paymentLink
      }
    })
    return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS', orderUpdate))
  } catch (error: any) {
    console.log(error)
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
    let result = await prisma.order.findFirst({
      where: {
        id: parseInt(order_id)
      },
      include: {
        recipient_information: {
          select: {
            address: true,
            id: true,
            phone_number: true,
            name: true
          }
        },
        payment_method: true,
        shipping_method: true,
        voucher: {
          select: {
            id: true,
            name: true
          }
        },
        order_detail: {
          select: {
            id: true,
            price: true,
            quantity: true,
            variant: {
              select: {
                color: {
                  select: {
                    id: true,
                    name: true
                  }
                },
                product: {
                  select: {
                    id: true,
                    name: true
                  }
                },
                id: true,
                size: true
              }
            }
          }
        }
      }
    })
    if (!result) {
      throw new AppError('BAD_REQUEST', 'ORDER_NOT_FOUND')
    }
    let orderDetailFinal = await Promise.all(
      result.order_detail.map(async (order_detail) => {
        let image = await prisma.product_image.findFirst({
          where: {
            product_id: order_detail.variant.product.id,
            color_id: order_detail.variant.color.id
          },
          select: {
            image: true
          }
        })

        return { ...order_detail, image: image }
      })
    )
    result.order_detail = orderDetailFinal
    return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS', result))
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
      const record = await prisma.order.update({
        where: {
          id: checkOrder.id
        },
        data: {
          state: new_state
        }
      })
      if (new_state === ORDER_STATE.CANCEL) {
        const year = dayjs(record.created_at).year()
        const month = dayjs(record.created_at).month() + 1
        cancelOrderService(checkOrder.id, month, year)
      }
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
      const record = await prisma.order.update({
        where: {
          id: checkOrder.id
        },
        data: {
          state: new_state
        }
      })
      if (new_state === ORDER_STATE.CANCEL) {
        const year = dayjs(record.created_at).year()
        const month = dayjs(record.created_at).month() + 1
        cancelOrderService(checkOrder.id, month, year)
      }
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
    return res.json(resultTemplate('SUCCESS', 'SUCCESS', { waiting, confirm, shipping, done, cancel }))
  } catch (error: any) {
    next(error)
  }
}

export const payosTransferHandler = async (req: Request, res: Response, next: NextFunction) => {
  try {
    console.log('payment handler')
    const webhookData = payos.verifyPaymentWebhookData(req.body)

    if (['Ma giao dich thu nghiem', 'VQRIO123'].includes(webhookData.description)) {
      return res.json(resultTemplate('SUCCESS', 'SUCCESS'))
    }
    const io = req.io
    if (io) {
      io.to(`order_${webhookData.orderCode}`).emit('paymentUpdated', {
        orderId: webhookData.orderCode,
        status: 'PAID'
      })
    }
    await prisma.order.update({
      where: {
        id: webhookData.orderCode
      },
      data: {
        transaction_at: dayjs(webhookData.transactionDateTime).toDate(),
        webhook_data: webhookData
      }
    })

    return res.json(resultTemplate('SUCCESS', 'SUCCESS'))
  } catch (error) {
    next(error)
  }
}

export const getOrderOfUserWithState = async (req: Request, res: Response, next: NextFunction) => {
  const { state, page, limit } = req.query as IGetOrderOfUserWithState
  const user = req.user
  if (!user) {
    throw new AppError('BAD_REQUEST', 'USER_NOT_FOUND')
  }
  try {
    const orders = await prisma.order.findMany({
      where: {
        state: state,
        recipient_information: {
          user_id: user.id
        }
      },
      skip: page ? (parseInt(page) - 1) * parseInt(limit ? limit : '6') : undefined,
      take: limit ? parseInt(limit) : 6,
      orderBy: {
        created_at: 'desc'
      },
      include: {
        recipient_information: true,
        shipping_method: true,
        order_detail: {
          take: 1,
          select: {
            quantity: true,
            price: true,
            variant: {
              select: {
                size: true,
                product: {
                  select: {
                    id: true,
                    name: true
                  }
                },
                color: {
                  select: {
                    id: true,
                    name: true
                  }
                }
              }
            }
          }
        },
        payment_method: true
      }
    })
    return res.json(resultTemplate('SUCCESS', 'SUCCESS', orders))
  } catch (error: any) {
    next(error)
  }
}

export const orderDetailOfUserNotYetReview = async (req: Request, res: Response, next: NextFunction) => {
  const user = req.user
  const { limit, page } = req.query as IOrderDetailOfUserNotYetReview
  try {
    if (!user) {
      throw new AppError('BAD_REQUEST', 'USER_NOT_FOUND')
    }
    const orderDetail = await prisma.order_detail.findMany({
      where: {
        order: {
          recipient_information: {
            user_id: user.id
          },
          state: ORDER_STATE.DONE
        },
        review: {
          none: {}
        }
      },
      skip: page ? (parseInt(page) - 1) * parseInt(limit ? limit : '10') : undefined,
      take: limit ? parseInt(limit) : 10,
      orderBy: {
        order: {
          done_at: 'desc'
        }
      },
      include: {
        variant: {
          select: {
            color: {
              select: {
                id: true,
                name: true
              }
            },
            product: {
              select: {
                id: true,
                name: true
              }
            },
            size: true
          }
        }
      }
    })

    let result = await Promise.all(
      orderDetail.map(async (order_detail) => {
        let image = await prisma.product_image.findFirst({
          where: {
            product_id: order_detail.variant.product.id,
            color_id: order_detail.variant.color.id
          },
          select: {
            image: true
          }
        })
        return { ...order_detail, image: image }
      })
    )

    return res.json(resultTemplate('SUCCESS', 'SUCCESS', result))
  } catch (error: any) {
    next(error)
  }
}
