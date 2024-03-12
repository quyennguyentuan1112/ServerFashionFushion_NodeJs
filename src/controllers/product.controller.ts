import { addColors } from 'winston'
import { NextFunction, Request, Response } from 'express'
import {
  ICreateProduct,
  ICreateVariant,
  IGetProduct,
  ISearchProductByName,
  IFilterProduct,
  IGetProductDetail,
  IGetAllProduct,
  IGetProductNew,
  IUpdateProduct,
  IGetVariant
} from '@/schema/product.schema'
import prisma from '@/libs/prisma'
import { resultTemplate } from '@/utils/result-template'
import { VARIANT_SIZE } from '@/config/constants'
import { AppError } from '@/config/appError'
import { session } from '@/neo4j/configDbNeo4j'

export const createProduct = async (req: Request, res: Response, next: NextFunction) => {
  const data: ICreateProduct = req.body
  try {
    const product = await prisma.product.create({
      data: {
        ...data
      }
    })

    await session.run(
      'MERGE (p:Product {id: $product_id, name: $name}) WITH p MATCH (c:Category {id: $category_id}) MERGE (p)-[:IS_IN]->(c) ',
      { product_id: product.id, name: product.name, category_id: product.category_id }
    )

    return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS', { product_id: product.id }))
  } catch (error: any) {
    next(error)
  }
}

export const updateProduct = async (req: Request, res: Response, next: NextFunction) => {
  const data: IUpdateProduct = req.body

  try {
    const updateProduct = await prisma.product.update({
      where: {
        id: data.id
      },
      data
    })
    await session.run(
      'MATCH (p:Product {id: $id})-[r:IS_IN]->() DELETE r WITH p MATCH (c:Category {id: $category_id}) CREATE (p)-[:IS_IN]->(c)',
      { id: updateProduct.id, category_id: updateProduct.category_id }
    )
    return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS'))
  } catch (error: any) {
    next(error)
  }
}

export const deleteProduct = async (req: Request, res: Response, next: NextFunction) => {
  const id = parseInt(req.query.id as string)
  try {
    const product = await prisma.product.findFirst({
      where: {
        id
      }
    })
    if (!product) {
      throw new AppError('NOT_FOUND', 'NOT_FOUND')
    }

    await prisma.variant.deleteMany({
      where: {
        product_id: id
      }
    })

    await prisma.product.delete({
      where: {
        id
      }
    })

    await session.run('MATCH (p:Product {id: $id})-[r:HAS]->(v:Variant) DETACH DELETE p, v, r', { id })
    return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS'))
  } catch (error: any) {
    next(error)
  }
}

export const getVariant = async (req: Request, res: Response, next: NextFunction) => {
  const data = req.query as IGetVariant
  const product_id = parseInt(data.product_id)
  const color_id = data.color_id ? parseInt(data.color_id) : undefined
  const size = data.size
  try {
    const variants = await prisma.variant.findMany({
      where: {
        product_id,
        color_id,
        size
      },
      include: {
        color: true,
        variant_image: true
      }
    })
    res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS', variants))
  } catch (error: any) {
    next(error)
  }
}

export const createVariant = async (req: Request, res: Response, next: NextFunction) => {
  const { color_id, product_id, price_export, price_import, price_sale, remain_quantity, size }: ICreateVariant =
    req.body
  const file = req.files as Express.MulterS3.File[]
  try {
    if (size && VARIANT_SIZE.includes(size) === false) {
      throw new AppError('BAD_REQUEST', 'INVALID_VARIANT_SIZE')
    }

    const existedProduct = await prisma.product.findFirst({ where: { id: parseInt(product_id) } })
    if (!existedProduct) {
      throw new AppError('BAD_REQUEST', 'PRODUCT_NOT_EXISTED')
    }

    const exitstedVariant = await prisma.variant.findFirst({
      where: {
        color_id: parseInt(color_id),
        product_id: parseInt(product_id),
        size: size
      }
    })

    if (exitstedVariant) {
      throw new AppError('BAD_REQUEST', 'VARIANT_EXISTED')
    }
    const variant = await prisma.variant.create({
      data: {
        price_export: price_export ? parseInt(price_export) : null,
        price_import: price_import ? parseInt(price_import) : null,
        price_sale: price_sale ? parseInt(price_sale) : null,
        remain_quantity: remain_quantity ? parseInt(remain_quantity) : null,
        size: size,
        color_id: parseInt(color_id),
        product_id: parseInt(product_id),
        variant_image: {
          createMany: {
            data: file.map((item) => ({
              image: item.location
            }))
          }
        }
      }
    })

    await session.run(
      'MERGE (v:Variant {id: $variant_id, quantity: $quantity}) WITH v MATCH (p:Product {id: $product_id}) MERGE (p)-[:HAS]->(v) ',
      { variant_id: variant.id, quantity: variant.remain_quantity, product_id: variant.product_id }
    )

    return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS'))
  } catch (error: any) {
    next(error)
  }
}

export const getProducts = async (req: Request, res: Response, next: NextFunction) => {
  const { page, limit, search, category_id } = req.query as IGetProduct
  try {
    const products = await prisma.product.findMany({
      skip: page ? (parseInt(page) - 1) * parseInt(limit ? limit : '10') : undefined,
      take: limit ? parseInt(limit) : 10,
      where: {
        category_id: category_id ? parseInt(category_id.toString()) : undefined,
        name: search ? { contains: search } : undefined
      },
      orderBy: {}
    })

    return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS', products))
  } catch (error: any) {
    next(error)
  }
}

export const searchProductByName = async (req: Request, res: Response, next: NextFunction) => {
  const { search_string } = req.body as ISearchProductByName
  try {
    const variant = await prisma.variant.findMany({
      where: {
        product: {
          name: {
            contains: search_string,
            mode: 'insensitive'
          }
        }
      },
      include: {
        color: true,
        product: {
          select: {
            id: true,
            name: true,
            avg_rating: true
          }
        },
        variant_image: {
          select: {
            id: true,
            image: true
          }
        }
      }
    })
    res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS', variant))
  } catch (error: any) {
    next(error)
  }
}

export const filterProduct = async (req: Request, res: Response, next: NextFunction) => {
  const {
    list_category_id,
    min_price,
    max_price,
    min_avg_rating,
    list_material,
    list_color_id,
    list_pattern
  }: IFilterProduct = req.body
  try {
    const variant = await prisma.variant.findMany({
      where: {
        product: {
          category_id: {
            in: list_category_id || undefined
          },
          material: {
            in: list_material || undefined
          },
          pattern: {
            in: list_pattern || undefined
          },
          avg_rating: {
            gte: min_avg_rating
          }
        },
        price_sale: {
          lte: max_price,
          gte: min_price
        },
        color_id: {
          in: list_color_id || undefined
        }
      },
      include: {
        color: true,
        product: {
          select: {
            id: true,
            name: true,
            avg_rating: true
          }
        },
        variant_image: {
          select: {
            id: true,
            image: true
          }
        }
      }
    })
    res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS', variant))
  } catch (error: any) {
    next(error)
  }
}

export const getProductDetailData = async (req: Request, res: Response, next: NextFunction) => {
  const { product_id } = req.query as IGetProductDetail
  try {
    const productData = await prisma.product.findFirst({
      where: {
        id: parseInt(product_id)
      },
      include: {
        variants: {
          include: {
            color: true,
            variant_image: {
              select: {
                id: true,
                image: true
              }
            }
          }
        }
      }
    })
    res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS', { productData }))
  } catch (error: any) {
    next(error)
  }
}

export const getProductDetailReview = async (req: Request, res: Response, next: NextFunction) => {
  const { product_id, star } = req.query as IGetProductDetail

  try {
    const productReview = await prisma.review.findMany({
      where: {
        order_detail: {
          variant: {
            product_id: parseInt(product_id)
          }
        },
        rating: star ? parseInt(star) : undefined
      },
      orderBy: [
        {
          created_at: 'desc'
        },
        {
          rating: 'desc'
        }
      ],
      include: {
        user: {
          select: {
            name: true,
            email: true
          }
        }
      }
    })
    res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS', productReview))
  } catch (error: any) {
    next(error)
  }
}

export const getAllProduct = async (req: Request, res: Response, next: NextFunction) => {
  const { page, limit }: IGetAllProduct = req.query
  try {
    const products = await prisma.product.findMany({
      skip: page ? (parseInt(page) - 1) * parseInt(limit ? limit : '10') : undefined,
      take: limit ? parseInt(limit) : 10
    })
    res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS', products))
  } catch (error: any) {
    next(error)
  }
}

export const getNewProduct = async (req: Request, res: Response, next: NextFunction) => {
  const { limit } = req.query as IGetProductNew
  try {
    const products = await prisma.product.findMany({
      take: limit ? parseInt(limit) : 6,
      orderBy: {
        created_at: 'desc'
      },
      select: {
        id: true,
        name: true,
        variants: {
          take: 1,
          select: {
            id: true,
            price_sale: true,
            price_export: true,
            variant_image: {
              select: {
                id: true,
                image: true
              }
            }
          }
        }
      }
    })
    res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS', products))
  } catch (error: any) {
    next(error)
  }
}

export const getColor = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const colors = await prisma.color.findMany()
    res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS', colors))
  } catch (error: any) {
    next(error)
  }
}
