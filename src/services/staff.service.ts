import { ORDER_STATE } from '@/config/constants'
import prisma from '@/libs/prisma'

export const countOrder = async () => {
  try {
    const orderCount = await prisma.order.count({
      where: {
        state: ORDER_STATE.DONE
      }
    })
    return orderCount
  } catch (error: any) {
    throw new Error(error)
  }
}

export const revenueSum = async () => {
  try {
    return await prisma.order_detail.aggregate({
        where: {
          order: {
            state: ORDER_STATE.DONE
          }
        },
        _sum: {
          price: true
        }
      })
  } catch (error: any) {
    throw new Error(error)
  }
}

export const processingSum = async () => {
  try {
    return await prisma.order_detail.aggregate({
        where: {
          order: {
            state: {
              in: [ORDER_STATE.WAITING, ORDER_STATE.SHIPPING, ORDER_STATE.CONFIRM]
            }
          }
        },
        _sum: {
          price: true
        }
      })
  } catch (error: any) {
    throw new Error(error)
  }
}

export const cancelCount = async () => {
  try {
    return await prisma.order.count({
        where: {
          state: ORDER_STATE.CANCEL
        }
      })
  } catch (error: any) {
    throw new Error(error)
  }
}
