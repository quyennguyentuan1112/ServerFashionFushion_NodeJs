import { AppError } from '@/config/appError'
import { SORT } from '@/config/constants'
import prisma from '@/libs/prisma'
import axios, { AxiosError } from 'axios'

export const uploadFilesImageService = async (imagesId: string[], locations: string[]) => {
  try {
    const response = await axios.post(`${process.env.FASTAPI_BACKEND_URL}/upload/`, {
      images_id: imagesId,
      locations: locations
    })
    console.log(response.data)
    return response
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError
      if (axiosError.response) {
        console.error('Request failed with response:', axiosError.response.data)
        // Handle error response from server
      } else {
        console.error('Request failed with error:', axiosError.message)
        // Handle other types of errors (network error, etc.)
      }
    } else {
      console.error('Request failed with unknown error:', error)
      // Handle unknown errors
    }
  }
}

export const deleteFilesImageService = async (image_id: string) => {
  try {
    const response = await axios.post(`${process.env.FASTAPI_BACKEND_URL}/delete/`, {
      id: image_id
    })
    console.log(response.data)
    return response
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError
      if (axiosError.response) {
        console.error('Request failed with response:', axiosError.response.data)
        // Handle error response from server
      } else {
        console.error('Request failed with error:', axiosError.message)
        // Handle other types of errors (network error, etc.)
      }
    } else {
      console.error('Request failed with unknown error:', error)
      // Handle unknown errors
    }
  }
}

export const searchByImageBase64 = async (base64Image: string) => {
  try {
    const response = await axios.post(`${process.env.FASTAPI_BACKEND_URL}/search_base64/`, {
      image_base64: base64Image
    })
    const images_id = response.data.similar_images_id
    console.log('images_id', images_id)
    return images_id
  } catch (error) {
    throw new AppError('BAD_REQUEST', 'FAILED')
  }
}

export const getNewProductService = async (limit: number, root_category_id: number | undefined, page: number) => {
  const products = await prisma.product.findMany({
    take: limit || 6,
    skip: (page - 1) * limit || 0,
    orderBy: {
      created_at: 'desc'
    },
    select: {
      id: true,
      name: true,
      product_image: {
        select: {
          id: true,
          image: true,
          color_id: true
        }
      },
      variants: {
        take: 1,
        select: {
          id: true,
          price_sale: true,
          color_id: true,
          price_export: true
        }
      }
    },
    where: {
      category: {
        parent_category: {
          parent_category_id: root_category_id
        }
      }
    }
  })
  // Lọc ảnh theo Variant_id
  products.map((product) => {
    product.product_image = product.product_image.filter((item) => item.color_id === product.variants[0]?.color_id)
  })
  return products
}

interface IGetProductService {
  product_id?: number
  category_id?: number
  search?: string
  rating?: number
  page: number
  limit: number
  voucher_id?: number
  sort_by?: string
  image?: string
  min_price?: number
  max_price?: number
}

export const getProductService = async ({
  category_id,
  limit,
  page,
  product_id,
  voucher_id,
  rating,
  sort_by,
  search,
  image,
  min_price,
  max_price
}: IGetProductService) => {
  const product_images_id: number[] = []
  if (image) {
    console.log(image)
    const images_id: string[] = await searchByImageBase64(image)
    console.log('images_id', images_id)
    images_id.map((str) => product_images_id.push(parseInt(str)))
    console.log('product_images_id', product_images_id)
  }
  const handleSortBy = async (orderBy?: any) => {
    const variants = await prisma.variant.findMany({
      include: {
        product: {
          select: {
            id: true,
            name: true,
            avg_rating: true,
            product_image: {
              select: {
                image: true,
                color_id: true
              },
              take: 1
            }
          }
        }
      },
      where: {
        product: {
          OR: [
            { category_id: category_id },
            { category: { parent_category_id: category_id } },
            { category: { parent_category: { parent_category_id: category_id } } }
          ],
          // product_image: {
          //   some: {
          //     id: {
          //       in: product_images_id
          //     }
          //   }
          // },
          id: product_id,
          avg_rating: rating ? { gte: rating } : undefined,
          name: search ? { contains: search.toLowerCase(), mode: 'insensitive' } : undefined
        },
        OR: voucher_id
          ? [
              { product: { product_apply_voucher: { some: { voucher_id } } } },
              {
                product: {
                  category: {
                    category_apply_voucher: {
                      some: {
                        voucher_id
                      }
                    }
                  }
                }
              },
              { variant_apply_voucher: { some: { voucher_id } } }
            ]
          : undefined,
        AND: [
          {
            price_sale: min_price ? { gte: min_price } : undefined
          },
          {
            price_sale: max_price ? { lte: max_price } : undefined
          }
        ]
      },
      distinct: ['product_id'],
      take: limit,
      skip: (page - 1) * limit,
      orderBy
    })
    return variants.map((item) => ({ variants: [{ ...item, product: undefined }], ...item.product }))
  }
  switch (sort_by) {
    case SORT[0]:
      return handleSortBy([{ product: { avg_rating: 'desc' } }])
    case SORT[1]:
      return handleSortBy([{ price_sale: 'asc' }])
    case SORT[2]:
      return handleSortBy([{ price_sale: 'desc' }])
    case SORT[3]:
      return handleSortBy([
        {
          product: {
            created_at: 'desc'
          }
        }
      ])

    case SORT[4]:
    // TODO: Cần thực hiện việc lấy dữ liệu product từ Analyze_Product_monthly lấy ra sum 3 tháng gần nhất tính sum của 3 tháng đó và sort theo sum
    // return { rating: 'desc' }
    case SORT[5]:
      return handleSortBy([{ percent_sale: 'desc' }, { remain_quantity: 'desc' }])
    default:
      return await handleSortBy()
  }
}
