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
        return { ...order }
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

// interface ToxicResult {
//   label: string,

// }

// function hasMatchedLabel(arr : object[]) {
//   for (let i = 0; i < arr.length; i++) {
//     const results = arr[i].results

//     for (let j = 0; j < results.length; j++) {
//       if (results[j].match === true) {
//         return true
//       }
//     }
//   }

//   return false
// }
