import { AppError } from '@/config/appError'
import { SORT } from '@/config/constants'
import prisma from '@/libs/prisma'
import { Product } from '@prisma/client'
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

const getSortProduct = (sort_by: string) => {
  switch (sort_by) {
    case SORT[0]:
      return { avg_rating: 'desc' }
    case SORT[1]:
      return { price_sale: 'asc' }
    case SORT[2]:
      return { price_sale: 'desc' }
    case SORT[3]:
      return { created_at: 'desc' }
    case SORT[4]:
      return { rating: 'desc' }
    case SORT[5]:
      return { rating: 'desc' }
    default:
      return { created_at: 'desc' }
  }
}

interface IGetProductService {
  product_id?: number
  category_id?: number
  search?: string
  rating?: number
  page?: number
  limit?: number
  sort_by?: string
}

export const getProductService = async ({
  category_id,
  limit,
  page,
  product_id,
  rating,
  sort_by,
  search
}: IGetProductService) => {
  const query: any = {
    skip: page ? page * (limit ? limit : 10) : undefined,
    take: limit ? limit : 10,
    select: {
      id: true,
      name: true,
      product_image: {
        select: {
          image: true,
          color_id: true
        },
        take: 1
      },
      variants: {
        take: 1,
        orderBy: [{ price_sale: 'asc' }, { remain_quantity: 'desc' }]
      }
    },
    where: {
      category_id: category_id,
      id: product_id,
      avg_rating: rating ? { gte: rating } : undefined,
      name: search ? { contains: search.toLowerCase(), mode: 'insensitive' } : undefined
    }
  }
  switch (sort_by) {
    case SORT[0]:
      return await prisma.product.findMany({
        ...query,
        orderBy: [{ avg_rating: 'desc' }]
      })
    case SORT[1]:
      return await prisma.product.findMany({
        ...query,
        orderBy: [{ price_sale: 'asc' }]
      })
    case SORT[2]:
      return await prisma.product.findMany({
        ...query,
        orderBy: [{ price_sale: 'desc' }]
      })
    case SORT[3]:
      return await prisma.product.findMany({
        ...query,
        orderBy: [{ created_at: 'desc' }]
      })
    case SORT[4]:
    // TODO: Cần thực hiện việc lấy dữ liệu product từ Analyze_Product_monthly lấy ra sum 3 tháng gần nhất tính sum của 3 tháng đó và sort theo sum
    // return { rating: 'desc' }
    case SORT[5]:
      const products_id = await prisma.variant.findMany({
        select: { product_id: true },
        orderBy: [{ percent_sale: 'desc' }, { remain_quantity: 'desc' }],
        distinct: ['product_id']
      })
      const res: any[] = []

      for (const { product_id } of products_id) {
        const product = await prisma.product.findFirst({
          select: {
            id: true,
            name: true,
            product_image: {
              select: {
                image: true,
                color_id: true
              },
              take: 1
            },
            variants: {
              take: 1,
              orderBy: [{ percent_sale: 'desc' }]
            }
          },
          where: {
            id: product_id
          }
        })
        res.push(product)
      }

      return res
    default:
      return await prisma.product.findMany({
        ...query
      })
  }
}
