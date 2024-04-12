import prisma from '@/libs/prisma'
import dayjs from 'dayjs'

export const getOrderWithStateService = async (state: string, user_id: number) => {
  try {
    let result = await prisma.order.findMany({
      where: {
        recipient_information: {
          user_id: user_id
        },
        state: state
      },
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

    let resultFinal = await Promise.all(
      result.map(async (order) => {
        if (order.order_detail.length == 1) {
          let image = await prisma.product_image.findFirst({
            where: {
              product_id: order.order_detail[0].variant.product.id,
              color_id: order.order_detail[0].variant.color.id
            },
            select: {
              image: true
            }
          })

          return { ...order, image: image }
        }
        return { ...order, image: null }
      })
    )

    return resultFinal
  } catch (error: any) {
    throw new Error('Error occurred while query order')
  }
}

export const getAllOrderService = async (state: string) => {
  try {
    let result = await prisma.order.findMany({
      where: {
        state: state
      },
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

    let resultFinal = await Promise.all(
      result.map(async (order) => {
        if (order.order_detail.length == 1) {
          let image = await prisma.product_image.findFirst({
            where: {
              product_id: order.order_detail[0].variant.product.id,
              color_id: order.order_detail[0].variant.color.id
            },
            select: {
              image: true
            }
          })

          return { ...order, image: image }
        }
        return { ...order }
      })
    )

    return resultFinal
  } catch (error: any) {
    throw new Error('Error occurred while query order')
  }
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
