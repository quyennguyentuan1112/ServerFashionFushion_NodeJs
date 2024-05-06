import prisma from '@/libs/prisma'
import dayjs from 'dayjs'

interface IGetOrderWithStateServiceForUser {
  state?: string
  user_id?: number
  page?: number
  limit?: number
}

export const getOrderWithStateServiceForUser = async ({
  user_id,
  limit,
  page,
  state
}: IGetOrderWithStateServiceForUser) => {
  let result = await prisma.order.findMany({
    where: {
      recipient_information: {
        user_id: user_id
      },
      state: state
    },
    skip: page ? (page - 1) * (limit ? limit : 10) : undefined,
    take: limit || undefined,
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
                  id: true,
                  name: true
                }
              }
            }
          }
        },
        take: 1
      }
    }
  })

  let resultWithImage = await Promise.all(
    result.map(async (order) => {
      const image = await prisma.product_image.findFirst({
        where: {
          product_id: order.order_detail[0].variant.product.id,
          color_id: order.order_detail[0].variant.color.id
        },
        select: {
          image: true
        }
      })
      return {
        ...order,
        image: image?.image || null
      }
    })
  )
  resultWithImage.sort((a, b) => b.created_at.getTime() - a.created_at.getTime())
  return resultWithImage
}

interface IGetOrderWithStateServiceForAdmin {
  state?: string
  page?: number
  limit?: number
  user_id?: number
}

export const getOrderWithStateServiceForAdmin = async ({ limit, page, state, user_id }: IGetOrderWithStateServiceForAdmin) => {
  let result = await prisma.order.findMany({
    where: {
      state: state,
      recipient_information: {
        user_id: user_id
      }
    },
    skip: page ? (page - 1) * (limit ? limit : 10) : undefined,
    take: limit || undefined,
    orderBy: {
      created_at: 'desc'
    },
  })
  return result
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
