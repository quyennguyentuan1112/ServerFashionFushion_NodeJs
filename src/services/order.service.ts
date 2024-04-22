import prisma from '@/libs/prisma'
import dayjs from 'dayjs'

interface IGetOrderWithStateService {
  state?: string
  user_id?: number
  page: number
  limit: number
}

export const getOrderWithStateService = async ({ user_id, limit, page, state }: IGetOrderWithStateService) => {
  return await prisma.order.findMany({
    where: {
      recipient_information: {
        user_id: user_id
      },
      state: state
    },
    skip: (page - 1) * limit,
    take: limit,
    orderBy: {
      created_at: 'desc'
    },
    select: {
      id: true,
      amount: true,
      created_at: true,
      order_detail: {
        select: {
          quantity: true,
          price: true,
          variant: {
            select: {
              color: true,
              size: true,
              price_sale: true,
              price_export: true,
              product: {
                select: {
                  name: true,
                  product_image: {
                    select: {
                      image: true,
                      id: true
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  })
}

interface OrderItem {
  variant_id: number
  quantity: number
  price: number
}

export const createOrderService = async (variant_order: OrderItem[]) => {
  try {
    const currentYear = dayjs().year()
    const currentMonth = dayjs().month() + 1
    await Promise.all(
      variant_order.map(async (variant) => {
        const checkProductAnalysis = await prisma.analyze_product_monthly.findFirst({
          where: {
            product: {
              variants: {
                some: {
                  id: variant.variant_id
                }
              }
            },
            month: currentMonth,
            year: currentYear
          }
        })
        // records have not been created for this month
        if (!checkProductAnalysis) {
          const product = await prisma.product.findFirst({
            where: {
              variants: {
                some: {
                  id: variant.variant_id
                }
              }
            },
            select: {
              id: true
            }
          })
          if (!product) {
            return
          }
          await prisma.analyze_product_monthly.create({
            data: {
              year: currentYear,
              month: currentMonth,
              product_id: product.id,
              quantity: variant.quantity
            }
          })
        } else {
          await prisma.analyze_product_monthly.update({
            where: {
              id: checkProductAnalysis.id
            },
            data: {
              quantity: {
                increment: variant.quantity
              }
            }
          })
        }
      })
    )
  } catch (error: any) {
    console.log(error)
  }
}

export const cancelOrderService = async (order_id: number, month: number, year: number) => {
  try {
    const variantArray = await prisma.order_detail.findMany({
      where: {
        order_id: order_id
      }
    })
    await Promise.all(
      variantArray.map(async (variant) => {
        const checkProductAnalysis = await prisma.analyze_product_monthly.findFirst({
          where: {
            product: {
              variants: {
                some: {
                  id: variant.variant_id
                }
              }
            },
            month: month,
            year: year
          }
        })
        await prisma.analyze_product_monthly.update({
          where: {
            id: checkProductAnalysis?.id
          },
          data: {
            quantity: {
              decrement: variant.quantity
            }
          }
        })
      })
    )
  } catch (error: any) {
    console.log(error)
  }
}
